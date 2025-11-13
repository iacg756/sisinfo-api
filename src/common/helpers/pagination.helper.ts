import {
  Repository,
  Brackets,
  SelectQueryBuilder,
  FindOptionsOrder,
  FindManyOptions,
  ObjectLiteral,
} from 'typeorm';
import { PaginationQueryDto, SortOrder } from '../dto/paginationQuery.dto';
import { PaginationResult } from '../interface/paginationResult.interface';

export interface PaginateOptions<T> {
  query: PaginationQueryDto;
  allowedFilterableFields?: (keyof T & string)[];
  allowedSearchableFields: (keyof T & string)[];
  relations?: string[];
  defaultSortField?: keyof T & string;
  useQueryBuilder?: boolean;
}

export async function paginate<T extends ObjectLiteral>(
  repository: Repository<T>,
  options: PaginateOptions<T>,
): Promise<PaginationResult<T>> {
  const {
    page = 1,
    limit = 10,
    sortField,
    sortOrder = SortOrder.ASC,
    search,
    searchFields,
    filter,
  } = options.query;
  console.log('Pagination Query:', options.query);

  const {
    allowedFilterableFields = [],
    allowedSearchableFields,
    relations = [],
    defaultSortField,
    useQueryBuilder = false,
  } = options;

  const skip = (page - 1) * limit;

  if (useQueryBuilder || filter || search) {
    return await paginateWithQueryBuilder(repository, options);
  }

  const order: FindOptionsOrder<T> = {};
  const sortBy = sortField || defaultSortField;
  if (sortBy) {
    (order as any)[sortBy] = sortOrder;
  }

  const findOptions: FindManyOptions<T> = {
    take: limit,
    skip,
    order,
    relations,
  };

  const [data, totalItems] = await repository.findAndCount(findOptions);
  return {
    data,
    meta: {
      totalItems,
      itemCount: data.length,
      itemsPerPage: limit,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
    },
  };
}

async function paginateWithQueryBuilder<T extends ObjectLiteral>(
  repository: Repository<T>,
  options: PaginateOptions<T>,
): Promise<PaginationResult<T>> {
  const {
    query: {
      page = 1,
      limit = 10,
      sortField,
      sortOrder = SortOrder.ASC,
      search,
      searchFields,
      filter,
    },
    allowedFilterableFields = [],
    allowedSearchableFields,
    relations = [],
    defaultSortField,
  } = options;

  const skip = (page - 1) * limit;
  const entityName = repository.metadata.tableName;
  const alias = entityName.toLowerCase();

  let queryBuilder: SelectQueryBuilder<T> =
    repository.createQueryBuilder(alias);

  relations.forEach((relation) => {
    queryBuilder = queryBuilder.leftJoinAndSelect(
      `${alias}.${relation}`,
      relation,
    );
  });

  if (filter && Object.keys(filter).length > 0) {
    Object.entries(filter).forEach(([field, value]) => {
      if (allowedFilterableFields.includes(field as keyof T & string)) {
        if (value === 'true' || value === 'false') {
          queryBuilder = queryBuilder.andWhere(
            `${alias}.${field} = :${field}`,
            {
              [field]: value === 'true',
            },
          );
        } else if (value === 'null') {
          queryBuilder = queryBuilder.andWhere(`${alias}.${field} IS NULL`);
        } else if (typeof value === 'string' && value.includes(',')) {
          const values = value.split(',').map((v) => v.trim());
          queryBuilder = queryBuilder.andWhere(
            `${alias}.${field} IN (:...${field})`,
            {
              [field]: values,
            },
          );
        } else {
          queryBuilder = queryBuilder.andWhere(
            `${alias}.${field} = :${field}`,
            {
              [field]: value,
            },
          );
        }
      }
    });
  }

  if (search && search.trim().length > 0) {
    const fieldsToSearch =
      searchFields && searchFields.length > 0
        ? searchFields.filter((field) =>
            allowedSearchableFields.includes(field as keyof T & string),
          )
        : allowedSearchableFields;

    if (fieldsToSearch.length > 0) {
      queryBuilder = queryBuilder.andWhere(
        new Brackets((qb) => {
          fieldsToSearch.forEach((field, index) => {
            const paramName = `search_${field}`;
            if (index === 0) {
              qb.where(`LOWER(${alias}.${field}) LIKE LOWER(:${paramName})`, {
                [paramName]: `%${search}%`,
              });
            } else {
              qb.orWhere(`LOWER(${alias}.${field}) LIKE LOWER(:${paramName})`, {
                [paramName]: `%${search}%`,
              });
            }
          });
        }),
      );
    }
  }

  const sortBy = sortField || defaultSortField;
  if (sortBy) {
    queryBuilder = queryBuilder
      .orderBy(`${alias}.${sortBy}`, sortOrder)
      .addOrderBy(`${alias}.id`, 'ASC');
  } else {
    queryBuilder = queryBuilder.orderBy(`${alias}.id`, 'ASC');
  }

  queryBuilder = queryBuilder.skip(skip).take(limit);

  const [data, totalItems] = await queryBuilder.getManyAndCount();
  return {
    data,
    meta: {
      totalItems,
      itemCount: data.length,
      itemsPerPage: limit,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
    },
  };
}
