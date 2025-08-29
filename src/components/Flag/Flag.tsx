import React, { useEffect, useState } from "react";
import type { FlagProps } from "./types";

// 顏色對照表
const colorMap = [
  { id: 0, modifier: '--red' },
  { id: 1, modifier: '--orange' },
  { id: 2, modifier: '--blue' },
  { id: 3, modifier: '--green' },
]

const Flag: React.FC<FlagProps> = (props) => {
  const [modifier, setModifier] = useState<string>('');
  const [clsName, setClsName] = useState<string>('');

  useEffect(() => {
    const find = colorMap.find(it => it.id === +props.id);
    if (find) setModifier(find.modifier);

    let _clsName = 'bi-flag-fill';
    if (props.id === '0') _clsName = 'bi-exclamation-triangle-fill';

    setClsName("bi " + _clsName);
  }, [props.id]);

  return (
    <div className={`me-2 todo__circle ${modifier ? `todo__circle${modifier}` : ''}`}>
      <div key={`flag-${props.id}`} className={`todo__img ${props.id === '0' ? 'todo__img--top-minus-2' : 'todo__img--rotate'}`}>
        <i className={clsName + ' todo__img' + modifier}></i>
      </div>
    </div>
  );
};

export default Flag;
