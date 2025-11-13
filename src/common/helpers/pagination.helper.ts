import {
  Repository,
  FindManyOptions,
  FindOptionsWhere,
  Like,
  FindOptionsOrder,
} from 'typeorm';
import { PaginationQueryDto, SortOrder } from '../dto/paginationQuery.dto';
import { PaginationResult } from '../interface/paginationResult.interface';

export interface PaginateOptions<T> {
  query: PaginationQueryDto;
  where?: FindOptionsWhere<T> | FindOptionsWhere<T>[];
  relations?: string[];
  allowedSearchableFields: (keyof T & string)[];
}

export async function paginate<T extends object>(
  repository: Repository<T>,
  options: PaginateOptions<T>,
): Promise<PaginationResult<T>> {
  const {
    page = 1,
    limit = 10,
    sortField,
    sortOrder = SortOrder.ASC,
  } = options.query;

  const { search, searchFields } = options.query;
  const { allowedSearchableFields } = options;

  const skip = (page - 1) * limit;

  const order: FindOptionsOrder<T> = {};
  if (sortField) {
    (order as any)[sortField] = sortOrder;
  }

  let where: FindOptionsWhere<T> | FindOptionsWhere<T>[] = options.where || {};

  if (search && allowedSearchableFields && allowedSearchableFields.length > 0) {
    const fieldsToUse =
      searchFields && searchFields.length > 0
        ? searchFields.filter((field) =>
            allowedSearchableFields.includes(field as keyof T & string),
          )
        : allowedSearchableFields;

    if (fieldsToUse.length > 0) {
      const searchConditions = fieldsToUse.map(
        (field) =>
          ({
            [field]: Like(`%${search}%`),
          } as FindOptionsWhere<T>),
      );

      const baseWhere = Array.isArray(where) ? where : [where];
      const finalWhere: FindOptionsWhere<T>[] = [];

      if (Object.keys(baseWhere[0]).length > 0) {
        baseWhere.forEach((w) => {
          searchConditions.forEach((sc) => {
            finalWhere.push({ ...w, ...sc });
          });
        });
        where = finalWhere;
      } else {
        where = searchConditions;
      }
    }
  }

  const findOptions: FindManyOptions<T> = {
    take: limit,
    skip: skip,
    where: where,
    order: order,
    relations: options.relations || [],
  };

  const [data, totalItems] = await repository.findAndCount(findOptions);

  const totalPages = Math.ceil(totalItems / limit);
  const itemCount = data.length;

  return {
    data,
    meta: {
      totalItems,
      itemCount,
      itemsPerPage: limit,
      totalPages,
      currentPage: page,
    },
  };
}