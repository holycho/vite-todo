import React, { Fragment, useEffect, useRef, useState } from 'react'
import './App.css'
import type { ExcelRow, TodoItem } from './types';
import _ from 'lodash';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import Pagination from './components/Pagination';
import RadioGroup from './components/RadioGroup';
import type { RadioItem } from './components/RadioGroup/types';
import Flag from './components/Flag';
import storageService from './core/services/storageService';
import { StorageKeysEnum } from './core/services/storageKeysEnum';
import ToastAlert from './components/ToastAlert';
import { useTranslation } from 'react-i18next';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx-js-style'; // xlsx 不支援表格樣式的變更，改用 xlsx-js-style
import commonService from './core/services/commonService';

const PAGE_SIZE = 6;

/** 優先序選項 */
const priorityOptions = [
  { id: 'emergency', text: '緊急', value: '0', lng: 'P_Val.p-0' },
  { id: 'high', text: '高', value: '1', lng: 'P_Val.p-1' },
  { id: 'middle', text: '中', value: '2', lng: 'P_Val.p-2' },
  { id: 'low', text: '低', value: '3', lng: 'P_Val.p-3' }
];

/** 語系選項 */
const lngOptions = [
  { id: 'en', text: 'English', value: 'en' },
  { id: 'zh_tw', text: '繁體中文', value: 'zh_tw' }
];

const orderOptions = [
  { id: 'orderByTimeAsc', text: '時間升序', value: 'timeAsc', lng: 'Sort.ByTimeAsc' },
  { id: 'orderByTimeDesc', text: '時間降序', value: 'timeDesc', lng: 'Sort.ByTimeDesc' },
  { id: 'orderByPriority', text: '優先權排序', value: 'priority', lng: 'Sort.ByPriority' }
];

const App: React.FC = () => {
  const { t, i18n } = useTranslation(); // 多語系
  const [lng, setLng] = useState<string>('zh_tw');
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [priority, setPriority] = useState<string>('');
  const [todoList, setTodoList] = useState<TodoItem[]>([]);
  const [showAlert, setShowAlert] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [editItem, setEditItem] = useState<TodoItem | null>(null);
  const [order, setOrder] = useState<string>('timeAsc');
  const msgRef = useRef<string>('');

  /**
   * @description 頁面初始
   */
  useEffect(() => {
    // 載入緩存資料
    const cache = storageService.getItem(StorageKeysEnum.TODO);
    if (cache) {
      const sorted = sortTodo(order, JSON.parse(cache));
      setTodoList(sorted);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  useEffect(() => {
    // 載入語系
    const search = window.location.search;
    const params = new URLSearchParams(search);
    const paramLng = params.get('lng');
    const savedlng = storageService.getItem(StorageKeysEnum.LNG);
    let lng = paramLng || savedlng;
    if (lng) {
      if (lng.includes('tw')) lng = 'zh_tw';
      setLng(lng);
      i18n.changeLanguage(lng);
    } else {
      setLng('zh_tw');
      i18n.changeLanguage('zh_tw');
    }
  }, [i18n]);

  const handleLngChange = (val: string) => {
    setLng(val);
    i18n.changeLanguage(val);
    storageService.setItem(StorageKeysEnum.LNG, val);
  }

  const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value);
  }

  const handleContentChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(event.target.value);
  }

  const handlePriority = (item: RadioItem) => {
    setPriority(item.value);
  }

  const handleAddClick = () => {
    if (!title || !content || !priority) return;
    const data = _.cloneDeep(todoList);
    const timestamp = Math.floor(Date.now() / 1000);
    data.push({
      id: uuidv4(),
      title,
      content,
      time: timestamp,
      priority
    });
    setTodoList(data);
    storageService.setItem(StorageKeysEnum.TODO, JSON.stringify(data));
    msgRef.current = `${title} ${t('Message.Add_Ok')}`;
    setShowAlert(true);

    // 自動關閉
    setTimeout(() => {
      setShowAlert(false);
      msgRef.current = '';
    }, 3000);
  }

  const handleResetClick = () => {
    setTitle('');
    setContent('');
    setPriority('');
  }

  const handleClearClick = () => {
    setTodoList([]);
    storageService.clear();
  }

  const handleTodoDelete = (item: TodoItem) => {
    const data = _.cloneDeep(todoList);
    const find = data.find(it => it.id === item.id);
    if (find) {
      const deleted = data.filter(it => it.id !== item.id);
      setTodoList(deleted);
      storageService.setItem(StorageKeysEnum.TODO, JSON.stringify(deleted));
      msgRef.current = `${item.title} ${t('Message.Delete_Ok')}`;
      setShowAlert(true);
    }

    // 自動關閉
    setTimeout(() => {
      setShowAlert(false);
      msgRef.current = '';
    }, 3000);
  }

  const handleItemTitleChange = (event: React.ChangeEvent<HTMLInputElement>, item: TodoItem) => {
    setEditItem({
      ...item,
      title: event.target.value
    })
  }

  const handleItemContentChange = (event: React.ChangeEvent<HTMLTextAreaElement>, item: TodoItem) => {
    setEditItem({
      ...item,
      content: event.target.value
    });
  }

  const handleItemSave = () => {
    const items = _.cloneDeep(todoList);
    if (editItem) {
      items.map(it => {
        if (it.id === editItem.id) {
          it.title = editItem.title;
          it.content = editItem.content;

          const timestamp = Math.floor(Date.now() / 1000);
          it.time = timestamp;
        }
        return it;
      });
      setTodoList(items);
      storageService.setItem(StorageKeysEnum.TODO, JSON.stringify(items));
    }

    msgRef.current = `${editItem ? `${editItem.title} ` : ''} ${t('Message.Modify_Ok')}`;
    setShowAlert(true);
    setEditItem(null);

    // 自動關閉
    setTimeout(() => {
      setShowAlert(false);
      msgRef.current = '';
    }, 3000);
  }

  const handleOrderChange = (val: string) => {
    setOrder(val);
    const sorted = sortTodo(val);
    setTodoList(sorted);
  }

  const sortTodo = (type: string, dataSource?: TodoItem[]) => {
    const items = _.cloneDeep(dataSource ?? todoList);
    let ordered = items;
    switch (type) {
      case 'priority': {
        ordered = items.sort((a, b) => +a.priority - +b.priority);
        break;
      }
      // 時間升序
      case 'timeAsc': {
        ordered = items.sort((a, b) => a.time - b.time);
        break;
      }
      // 時間降序
      case 'timeDesc': {
        ordered = items.sort((a, b) => b.time - a.time);
        break;
      }
      default: {
        break;
      }
    }
    return ordered;
  }

  const exportExcel = async () => {
    const timestamp = Math.floor(Date.now() / 1000);
    // 根據語系產生 Header
    const items: ExcelRow[] = [{ title: t("Title"), content: t("Content"), priority: t("Priority"), time: t("Time") }];
    // 轉換 row
    _.cloneDeep(todoList).forEach(it => {
      const priority = priorityOptions.find(p => p.value === it.priority);
      items.push({
        title: it.title,
        content: it.content,
        priority: priority ? t(priority ? priority.lng : it.priority) : it.priority,
        time: dayjs.unix(it.time).format('YYYY-MM-DD HH:mm:ss')
      });
    });
    const options = {
      header: ["title", "content", "priority", "time"],
      skipHeader: true
    };
    const worksheet = XLSX.utils.json_to_sheet(items, options);
    worksheet['!cols'] = commonService.getHeaderColWidth();
    const color = '95d2e7';
    const headerCell = ['A', 'B', 'C', 'D'];
    for (let col = 0; col < headerCell.length; col++) {
      const cellName = `${headerCell[col]}1`;
      worksheet[cellName].s = commonService.getHeaderStyle(color);
    }
    for (let row = 0; row < todoList.length; row++) {
      for (let col = 0; col < headerCell.length; col++) {
        const cellName = `${headerCell[col]}${row + 2}`;
        // 優先權欄位文字顏色需顯示對應顏色
        const priority = todoList[row].priority;
        let color = "000000";
        switch (priority) {
          case "0": {
            if (cellName.includes("C")) color = "FF0000";
            break;
          }
          case "1": {
            if (cellName.includes("C")) color = "FFA500";
            break;
          }
          case "2": {
            if (cellName.includes("C")) color = "0000FF";
            break;
          }
          case "3": {
            if (cellName.includes("C")) color = "00FF00";
            break;
          }
          default:
            break;
        }
        worksheet[cellName].s = commonService.getCellStyle(color);
      }
    }
    const workbook = { Sheets: { Sheet1: worksheet }, SheetNames: ['Sheet1'] };
    const excelBuffer = await XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data: Blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
    });
    saveAs(data, `todo_list_${timestamp}.xlsx`);
  }

  return (
    <div className="position-relative">
      <ToastAlert
        title={t('Message_Type.System')}
        msg={msgRef.current}
        show={showAlert && !!msgRef.current}
        showTime={true}
        delay={3000}
        onClose={() => { setShowAlert(false); }}
      />
      {/* Header */}
      <div className="d-flex flex-row-reverse header">
        {lngOptions.map((it, index) => (
          <div key={`lng-${index}`} className="form-check my-3 me-3">
            <input className="form-check-input" type="radio" name="en" checked={it.value === lng} onChange={() => handleLngChange(it.value)} />
            <label className="form-check-label">
              {it.text}
            </label>
          </div>
        ))}
        <div className="flex-fill fs-5 m-3 header__title">{t('Greeting')}</div>
      </div>
      {/* 新增與操作面版 */}
      <div className='p-3 mb-3 control-panel'>
        <div className="container">
          <div className='row'>
            {/* <div className='col-8'> */}
            <div className='col'>
              <div className='row my-3'>
                <div className='col-12 text-md-center text-xs-start'>
                  <p className='h3'>{t('AppName')}</p>
                </div>
              </div>
              <div className="row mb-3">
                <div className='col-md-4 col-xs-12'>
                  <div className='form-title'>{t('Title')}</div>
                </div>
                <div className="col-md-8 col-xs-12">
                  <input className='form-control w-100' value={title} onChange={handleTitleChange} />
                </div>
              </div>
              <div className="row mb-3">
                <div className='col-md-4 col-xs-12'>
                  <div className='form-title'>{t('Content')}</div>
                </div>
                <div className="col-md-8 col-xs-12">
                  <textarea className='form-control w-100' value={content} onChange={handleContentChange} />
                </div>
              </div>
              <div className="row mb-3">
                <div className='col-md-4 col-xs-12'>
                  <div className='form-title'>{t('Priority')}</div>
                </div>
                <div className="col-md-8 col-xs-12">
                  <RadioGroup groupId="priority" dataSource={priorityOptions} onChange={handlePriority} />
                </div>
              </div>
              <div className="row mb-3">
                <div className="col d-flex justify-content-center">
                  <button style={{ width: 80 }} type="button" className="btn btn-primary me-2" onClick={handleAddClick}>{t('Add')}</button>
                  <button style={{ width: 80 }} type="button" className="btn btn-primary me-2" onClick={handleResetClick}>{t('Reset')}</button>
                  <button style={{ width: 80 }} type="button" className="btn btn-primary me-2" onClick={handleClearClick}>{t('Clear')}</button>
                  <button type="button" className="btn btn-primary" onClick={exportExcel}>
                    <i className="bi bi-download me-1" />
                    {t('Export.AsXLSX')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* 待辦事項 */}
      <div className='container'>
        <div className="row mb-3">
          <div className="col d-flex flex-row-reverse">
            <div className="btn-group" role="group">
              {orderOptions.map((it, index) => (
                <Fragment key={`order-${index}`}>
                  <input type="radio" className="btn-check" name={it.value} id={it.id} checked={it.value === order} readOnly></input>
                  <label className="btn btn-outline-primary" htmlFor={it.value} onClick={() => handleOrderChange(it.value)}>{it.lng ? t(it.lng) : it.text}</label>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
        <div className='row'>
          {todoList.slice((currentPage - 1) * PAGE_SIZE, (currentPage - 1) * PAGE_SIZE + PAGE_SIZE).map((it) => (
            <div key={`todo-${it.id}`} className="col-md-4 col-sm-6 col-xs-12">
              <div className='card me-3 mb-3 w-100 todo'>
                <div className='card-header p-2'>
                  <div className='d-flex align-items-center'>
                    <Flag id={it.priority} />
                    {editItem && editItem.id === it.id ? (
                      <div className="flex-fill">
                        <input className='form-control' value={editItem.title} onChange={(event) => handleItemTitleChange(event, editItem)}></input>
                      </div>
                    ) : (
                      <div className='flex-fill fs-4 fw-bold text-wrap text-break'>{it.title}</div>
                    )}
                    {it.id !== editItem?.id && (
                      <>
                        <div className="ms-2">
                          <i style={{ cursor: 'pointer' }} className="bi bi-pencil fs-6 icon" onClick={() => { setEditItem(it); }}></i>
                        </div>
                        <div className="ms-2">
                          {/* <button type="button" className="btn-close" aria-label="刪除" onClick={() => handleTodoDelete(it)}></button> */}
                          <i style={{ cursor: 'pointer' }} className="bi bi-trash fs-6 icon" onClick={() => { handleTodoDelete(it); }}></i>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className='card-body p-2 d-flex flex-column'>
                  <div style={{ borderBottom: '1px solid lightgrey' }} className="flex-fill">
                    {it.id === editItem?.id ? (
                      <textarea rows={4} name={`${it.id}-content`} className='form-control w-100' value={editItem.content} onChange={(event) => handleItemContentChange(event, editItem)}></textarea>
                    ) : (
                      <p className='h5'>{it.content}</p>
                    )}
                  </div>
                  <div className="my-2">{dayjs.unix(it.time).format('YYYY-MM-DD HH:mm:ss')}</div>
                  {it.id === editItem?.id && (
                    <div className='d-flex justify-content-end mt-2'>
                      <button type='button' className='btn btn-outline-primary me-2' onClick={() => { setEditItem(null); }}>{t('Button.Cancel')}</button>
                      <button type='button' className='btn btn-primary' onClick={handleItemSave}>{t('Button.Save')}</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="row">
          <div className="col d-flex justify-content-center">
            <Pagination currentPage={currentPage} totalCount={todoList.length} perPageSize={PAGE_SIZE} onChange={(pageNo) => { setCurrentPage(pageNo); }} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
