function disambiguateLabel(key, value) {
  switch (key) {
    case 'taggedWith':
      return `Tagged with ${value}`;
    default:
      return value;
  }
}

function isEmpty(value) {
  if (Array.isArray(value)) {
    return value.length === 0;
  } else {
    return value === '' || value == null;
  }
}

function nonDecimalValue(val) {
  return val.replace(/[^0-9]/g, '');
}

function nonNegaiveValue(val) {
  if (isNaN(val)) {
    return false;
  }
  return true;
}

function percentageValue(e) {
  let re = /^-?\d*\.?\d{0,6}$/;
  var isValid = e.match(re) !== null;
  if (isValid || e[e.length - 1] === '%') {
    return true;
  }
  return false;
}

export {
  disambiguateLabel,
  isEmpty,
  nonNegaiveValue,
  percentageValue,
  nonDecimalValue,
};
