function disambiguateLabel(key, value) {
    switch (key) {
        case "taggedWith":
            return `Tagged with ${value}`;
        default:
            return value;
    }
}

function isEmpty(value) {
    if (Array.isArray(value)) {
        return value.length === 0;
    } else {
        return value === "" || value == null;
    }
}

function nonDecimalValue(val) {
    return val.replace(/[^0-9]/g, "");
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
    if (isValid || e[e.length - 1] === "%") {
        return true;
    }
    return false;
}
function negativeOrPositiveNumber(value) {
    const regex = /^-?\d*\.?\d*$/;
    // If input is empty or matches the regex, update the state
    return value === "" || regex.test(value);
}

function escapeRegExp(input) {
    return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function searchWithWildcard(input) {
    // Escape any special characters in the user input
    const escapedInput = escapeRegExp(input);

    // Construct the regular expression using the dynamic input
    const regexString = `.*${escapedInput}.*`;
    const regex = new RegExp(regexString, "gi");

    // Perform the search with the dynamic regular expression
    return input.match(regex) ? true : false;
}

function capitalizeString(str) {
    return str[0].toUpperCase() + str.substring(1);
}

function isObjectAndNotEmpty(obj) {
    return (
        obj && // Check if value is not null or undefined
        typeof obj === "object" && // Check if value is an object
        !Array.isArray(obj) && // Check if value is not an array
        Object.keys(obj).length > 0 // Check if object has properties
    );
}

export {
    disambiguateLabel,
    isEmpty,
    nonNegaiveValue,
    negativeOrPositiveNumber,
    percentageValue,
    nonDecimalValue,
    searchWithWildcard,
    capitalizeString,
    isObjectAndNotEmpty,
};
