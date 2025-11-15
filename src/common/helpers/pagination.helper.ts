import {
  Brackets,
  FindManyOptions,
  FindOptionsOrder,
  ObjectLiteral,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { PaginationQueryDto, SortOrder } from '../dto/paginationQuery.dto';
import { PaginationResult } from '../interface/paginationResult.interface';

export interface PaginateOptions<T extends ObjectLiteral> {
  query: PaginationQueryDto;
  allowedSearchableFields: ((keyof T & string) | string)[];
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
  const {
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
    allowedSearchableFields,
    relations = [],
    defaultSortField,
  } = options;

  const skip = (page - 1) * limit;
  const entityName = repository.metadata.tableName;
  const alias = entityName.toLowerCase();

  let queryBuilder: SelectQueryBuilder<T> =
    repository.createQueryBuilder(alias);

  const joinedRelations = new Set<string>();
  const joinedPaths = new Map<string, string>(); // Track relation path -> alias

  relations.forEach((relation) => {
    const parts = relation.split('.');
    let currentPath = '';
    let parentAlias = alias;
    
    parts.forEach((part, index) => {
      const previousPath = currentPath;
      currentPath = currentPath ? `${currentPath}.${part}` : part;
      
      // Check if this path has already been joined
      if (joinedPaths.has(currentPath)) {
        parentAlias = joinedPaths.get(currentPath)!;
        return;
      }
      
      // Generate unique alias for this relation
      // Use simple name for first level, full path for nested to avoid conflicts
      const relationAlias = index === 0 ? part : currentPath.replace(/\./g, '__');
      
      // Join this relation
      queryBuilder = queryBuilder.leftJoinAndSelect(
        `${parentAlias}.${part}`,
        relationAlias,
      );
      
      // Track this join
      joinedPaths.set(currentPath, relationAlias);
      joinedRelations.add(part);
      joinedRelations.add(currentPath);
      
      // Update parent for next iteration
      parentAlias = relationAlias;
    });
  });

  if (filter && Object.keys(filter).length > 0) {
    applyFilters(queryBuilder, filter, alias, joinedRelations);
  }

  if (search && search.trim().length > 0) {
    const fieldsToSearch =
      searchFields && searchFields.length > 0
        ? searchFields.filter((field) =>
            allowedSearchableFields.includes(field),
          )
        : allowedSearchableFields;

    if (fieldsToSearch.length > 0) {
      queryBuilder = queryBuilder.andWhere(
        new Brackets((qb) => {
          fieldsToSearch.forEach((field, index) => {
            const { fieldPath, paramName } = buildFieldPath(
              field,
              alias,
              joinedRelations,
            );
            const searchParamName = `search_${paramName}`;

            if (index === 0) {
              qb.where(`LOWER(${fieldPath}) LIKE LOWER(:${searchParamName})`, {
                [searchParamName]: `%${search}%`,
              });
            } else {
              qb.orWhere(
                `LOWER(${fieldPath}) LIKE LOWER(:${searchParamName})`,
                {
                  [searchParamName]: `%${search}%`,
                },
              );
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

function applyFilters<T extends ObjectLiteral>(
  queryBuilder: SelectQueryBuilder<T>,
  filter: Record<string, any>,
  alias: string,
  joinedRelations: Set<string>,
  prefix: string = '',
) {
  Object.entries(filter).forEach(([field, value]) => {
    const fullField = prefix ? `${prefix}.${field}` : field;

    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      applyFilters(queryBuilder, value, alias, joinedRelations, fullField);
      return;
    }

    const { fieldPath, paramName } = buildFieldPath(
      fullField,
      alias,
      joinedRelations,
    );

    if (value === 'true' || value === 'false') {
      queryBuilder.andWhere(`${fieldPath} = :${paramName}`, {
        [paramName]: value === 'true',
      });
    } else if (value === 'null') {
      queryBuilder.andWhere(`${fieldPath} IS NULL`);
    } else if (typeof value === 'string' && value.includes(',')) {
      const values = value.split(',').map((v) => v.trim());
      queryBuilder.andWhere(`${fieldPath} IN (:...${paramName})`, {
        [paramName]: values,
      });
    } else {
      queryBuilder.andWhere(`${fieldPath} = :${paramName}`, {
        [paramName]: value,
      });
    }
  });
}

function buildFieldPath(
  field: string,
  alias: string,
  joinedRelations: Set<string>,
): { fieldPath: string; paramName: string } {
  const parts = field.split('.');
  const paramName = field.replace(/\./g, '_');

  if (parts.length === 1) {
    return {
      fieldPath: `${alias}.${field}`,
      paramName,
    };
  }

  const [relation, ...rest] = parts;
  if (joinedRelations.has(relation)) {
    return {
      fieldPath: `${relation}.${rest.join('.')}`,
      paramName,
    };
  }

  return {
    fieldPath: field,
    paramName,
  };
}
