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
  searchableFields?: (keyof T & string)[];
  relations?: string[];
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
    search,
  } = options.query;

  const skip = (page - 1) * limit;

  const order: FindOptionsOrder<T> = {};
  
if (sortField) {
  (order as any)[sortField] = sortOrder;
}

  let where: FindOptionsWhere<T> | FindOptionsWhere<T>[] = options.where || {};

  if (search && options.searchableFields && options.searchableFields.length > 0) {
    const searchConditions = options.searchableFields.map(
      (field) =>
        ({
          [field]: Like(`%${search}%`),
        } as FindOptionsWhere<T>),
    );

    // Lógica de 'where' corregida y simplificada
    const baseWhere = Array.isArray(where) ? where : [where];
    const finalWhere: FindOptionsWhere<T>[] = [];

    if (Object.keys(baseWhere[0]).length > 0) {
        // Combina CADA 'where' base con CADA 'search' (AND-OR)
        baseWhere.forEach(w => {
            searchConditions.forEach(sc => {
                finalWhere.push({ ...w, ...sc });
            });
        });
        where = finalWhere;
    } else {
        // Si no hay 'where' base, solo usa el 'search' (OR)
        where = searchConditions;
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