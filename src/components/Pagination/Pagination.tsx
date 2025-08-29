import React, { useEffect, useState } from "react";
import type { PaginationProps } from "./types";

const styles: {[key: string]: React.CSSProperties} = {
  linkHover: {
    cursor: 'pointer'
  },
  linkDeny: {
    cursor: 'not-allowed'
  }
}

const Pagination: React.FC<PaginationProps> = (props) => {
  const pageNums = [...Array(Math.ceil(props.totalCount / props.perPageSize))].map((_, index) => index + 1);
  const [isPreviousAllowed, setIsPreviousAllowed] = useState<boolean>(true);
  const [isNextAllowed, setIsNextAllowed] = useState<boolean>(true);

  /**
   * @description 根據傳入參數，計算顯示頁碼
   */
  useEffect(() => {
    const pageCount = Math.ceil(props.totalCount / props.perPageSize);
    if (pageCount <= 1) {
      setIsPreviousAllowed(false);
      setIsNextAllowed(false);
      return;
    }
    if (props.currentPage > 1) {
      setIsPreviousAllowed(true);
    } else {
      setIsPreviousAllowed(false);
    }
    if (props.currentPage < pageCount) {
      setIsNextAllowed(true);
    } else {
      setIsNextAllowed(false);
    }
  }, [props.totalCount, props.perPageSize, props.currentPage]);

  const handleClick = (pageNo: number) => {
    if (props.onChange) props.onChange(pageNo);
  }
  
  return (
    <ul className="pagination">
      {/* 上一頁 */}
      {props.totalCount > 0 && (
        <li style={isPreviousAllowed ? styles.linkHover : styles.linkDeny} className={"page-item" + (isPreviousAllowed ? '' : ' disabled')}>
          <div className="page-link" aria-label="Previous" onClick={() => { const nextPage = props.currentPage - 1; props.onChange(nextPage); }}>
            <span aria-hidden="true">&laquo;</span>
          </div>
        </li>
      )}
      {/* 頁碼 */}
      {pageNums.map((it, index) => (
        <li style={styles.linkHover} key={`page-${index}`} className={"page-item" + (props.currentPage === it ? ' active' : '')} aria-current="page">
          <div className="page-link" onClick={() => handleClick(it)}>{it}</div>
        </li>
      ))}
      {/* 下一頁 */}
      {props.totalCount > 0 && (
        <li style={isNextAllowed ? styles.linkHover : styles.linkDeny} className={"page-item" + (isNextAllowed ? '' : ' disabled')}>
          <div className="page-link" aria-label="Next" onClick={() => { const nextPage = props.currentPage + 1; props.onChange(nextPage); }}>
            <span aria-hidden="true">&raquo;</span>
          </div>
        </li>
      )}
    </ul>
  );
};

export default Pagination;
