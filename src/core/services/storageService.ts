import type { StorageKeysEnum } from "./storageKeysEnum";

const getItem = (key: StorageKeysEnum) => {
  return localStorage.getItem(key);
}

const setItem = (key: StorageKeysEnum, val: string) => {
  localStorage.setItem(key, val);
}

const removeItem = (key: StorageKeysEnum) => {
  localStorage.removeItem(key);
}

const clear = () => {
  localStorage.clear()
}

export default {
  getItem,
  setItem,
  removeItem,
  clear
}
