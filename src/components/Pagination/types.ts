export interface PaginationProps {
  totalCount: number;
  perPageSize: number;
  currentPage: number;
  onChange: (pageNo: number) => void;
}