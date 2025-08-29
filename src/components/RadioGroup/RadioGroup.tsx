import React, { useState } from "react";
import type { RadioGroupProps, RadioItem } from "./types";
import { useTranslation } from "react-i18next";

const RadioGroup: React.FC<RadioGroupProps> = (props) => {
  const { t } = useTranslation();
  const [value, setValue] = useState<string | null>(null);

  const handleChange = (item: RadioItem) => {
    setValue(item.value);

    if (props.onChange) props.onChange(item);
  }

  return (
    <div className="d-flex flex-wrap">
      {props.dataSource.map((it, index) => (
        <div key={`${props.groupId}-${index}`} className="form-check me-3">
          <input className="form-check-input" type="radio" name={`${it.id}-${index}`} checked={it.value === value} onChange={() => handleChange(it)} />
          <label className="form-check-label">
            {it.lng ? t(it.lng) : it.text}
          </label>
        </div>
      ))}
    </div>
  );
};

export default RadioGroup;
