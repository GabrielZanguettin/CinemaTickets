import { PaginationQueryDto } from '@shared/interfaces/pagination/pagination-query-dto.interface';

export interface MovieQueryDto extends PaginationQueryDto {
  search?: string;
}
