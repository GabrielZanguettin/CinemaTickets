import { SortOrder } from '@shared/enums/pagination/sort-order.enum';

export interface PaginationQueryDto {
  page?: number;
  pageSize?: number;
  order?: SortOrder;
}
