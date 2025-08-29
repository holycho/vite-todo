const getHeaderColWidth = () => {
  return [
    { wch: 20 },
    { wch: 50 },
    { wch: 10 },
    { wch: 25 }
  ];
}

const getHeaderStyle = (color: string = "FFFFFF") => {
  return {
    font: {
      name: "Microsoft JhengHei"
    },
    fill: {
      patternType: "solid",
      fgColor: {
        rgb: color
      },
      bgColor: {
        rgb: color
      }
    },
    border: {
      bottom: {
        style: 'thin'
      }
    }
  };
};

const getCellStyle = (color: string = "000000") => {
  return {
    font: {
      name: "Microsoft JhengHei",
      color: {
        rgb: color
      }
    },
    alignment: {
      wrapText: true
    }
  };
}

export default {
  getHeaderColWidth,
  getHeaderStyle,
  getCellStyle
}