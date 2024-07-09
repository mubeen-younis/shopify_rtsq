<?php
/**
 * This file contains custom functions which will automatically loaded
 */

if (!function_exists('responseContent')) {
    /**
     * @param $message
     * @param $status
     *
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    function responseContent($content, $status = 200)
    {
        return response($content, $status)
            ->header('Content-Type', 'application/json; charset=utf-8');
    }
}


if (!function_exists('jsonDecode')) {
    function jsonDecode($json, $assoc = false)
    {
        if (blank($json)) {
            return [];
        }
        return json_decode($json, $assoc);
    }
}


if (!function_exists('jsonEncode')) {
    function jsonEncode($json)
    {
        if (blank($json)) {
            return json_encode([]);
        }
        return json_encode($json);
    }
}

if (!function_exists('removeKeyValues')) {
    function removeKeyValues($toRemoveKeys, $fromArray)
    {
        foreach ($toRemoveKeys as $keys) {
            unset($fromArray[$keys]);
        }
        return $fromArray;
    }
}

if (!function_exists('removeCommonKeys')) {
    function removeCommonKeys()
    {
        return ['provider_id', 'testType', 'store_id', 'store_url', 'installed_provider_id', 'providerRoute', 'action'];
    }
}

if (!function_exists('arrayOfResponse')) {
    function arrayOfResponse($error, $message, $data = [], $errors = [])
    {
        $resp = [];
        $resp['error'] = $error;
        $resp['message'] = $message;
        // if (!blank($data)) {
        $resp['data'] = $data;
        // }
        if (!blank($errors)) {
            $resp['errors'] = $errors;
        }
        return $resp;
    }
}

if (!function_exists('fdoError')) {
    /**
     * @param $message
     * @param $status
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    function fdoError($message, $status)
    {
        return response(['errors' => $message], $status)
            ->header('Content-Type', 'application/json; charset=utf-8');
    }
}

if (!function_exists('fdoSuccess')) {
    /**
     * Return the success response
     *
     * @param $content
     * @param  int  $status
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    function fdoSuccess($content, $status = 200)
    {
        return response($content, $status)
            ->header('Content-Type', 'application/json; charset=utf-8');
    }
}

if (!function_exists('getObjectData')) {
    function getObjectData($object, $toRemoveKeysFromObject)
    {
        $data = get_object_vars($object);
        $filteredData = removeKeyValues($toRemoveKeysFromObject, $data);
        return $filteredData;
    }
}

if (!function_exists('getUnqServiceCode')) {
    function getUnqServiceCode($provider, $code, $serviceCount)
    {
        $sCode = substr($code, 0, 5);
        return $provider.'_'.$sCode.'_'.$serviceCount;
    }
}

if (!function_exists('shopifyServicesArray')) {
    function shopifyServicesArray($label, $servicePrice, $currency, $description, $convertAmount = true)
    {
        return [
            'service_name' => $label,
            'service_code' => \Illuminate\Support\Str::orderedUuid()->toString(),
            'total_price' => $convertAmount == true ? numberFormat(convertDolsToCents($servicePrice)) : numberFormat($servicePrice),
            'currency' => $currency,
            'description' => $description
        ];
    }
}
if (!function_exists('sumQuoteTypesResults')) {
    function sumQuoteTypesResults($array, $column, $toSumColumn)
    {
        $sum = collect(array_column($array, $column));
        return $sum->sum($toSumColumn);

    }
}
if (!function_exists('convertDolsToCents')) {
    function convertDolsToCents($amountInDols)
    {
        $amountInDols = (float) $amountInDols;
        return $amountInDols * 100;

    }
}

if (!function_exists('convertCentsToDols')) {
    function convertCentsToDols($amountInCents)
    {
        $amountInCents = (float) $amountInCents;
        return $amountInCents / 100;

    }
}
if (!function_exists('numberFormat')) {
    function numberFormat($number)
    {
        return number_format($number, 2, '.', '');

    }
}
if (!function_exists('numberFormatForCSV')) {
    function numberFormatForCSV($number)
    {
        if (empty($number)) {
            return $number;
        }

        // Remove commas and spaces using regular expressions
        $number = (float) preg_replace('/[,\s]/', '', $number);

        try {
            // Determine the number of decimal places
            $decimalPlaces = strlen(substr(strrchr($number, "."), 1));

            // Format the number accordingly
            if ($decimalPlaces > 3) {
                $formattedNumber = number_format($number, 3, '.');
            } else {
                $formattedNumber = number_format($number, 2, '.');
            }

            return $formattedNumber;
        } catch (\Exception|Throwable $exception) {
            \Illuminate\Support\Facades\Log::info('Exception in numberFormatForCSV : '.$number.': Error :'.jsonEncode(getExceptionLogArr($exception)));
            return $number;
        }

    }
}
if (!function_exists('removeHttp')) {
    function removeHttp($url)
    {
        $disallowed = array('http://', 'https://');
        foreach ($disallowed as $d) {
            if (strpos($url, $d) === 0) {
                return str_replace($d, '', $url);
            }
        }
        return $url;
    }
}
if (!function_exists('removeString')) {
    function removeString($word)
    {
        return preg_replace("/[^0-9.]/", "", $word);
    }
}
if (!function_exists('removeUnicodeChars')) {
    function removeUnicodeChars($word)
    {
        return preg_replace('/[\x00-\x1F\x80-\xFF]/', '', $word);
    }
}
if (!function_exists('percentageOfTwoNums')) {
    function percentageOfTwoNums($num1, $num2)
    {
        return $num1 / $num2 * 100;
    }
}
if (!function_exists('getUuid')) {
    function getUuid()
    {
        return \Illuminate\Support\Str::orderedUuid()->toString();
    }
}

if (!function_exists('nestedLowercase')) {
    function nestedLowercase($value)
    {
        if (is_array($value)) {
            return array_map('nestedLowercase', $value);
        }
        return strtolower($value);
    }
}

if (!function_exists('hashedRequest')) {
    function hashedRequest($requestArray)
    {

        return md5(jsonEncode($requestArray));
    }
}

if (!function_exists('removeAllSpaces')) {
    function removeAllSpaces($string)
    {
        return str_replace(' ', '', $string);
    }
}

if (!function_exists('arrayKeyReplace')) {
    function arrayKeyReplace($item, $replaceWith, array $array)
    {
        foreach ($array as $key => $value) {
            $array[$key][$replaceWith] = $value[$item];
            unset($array[$key][$item]);
        }
        return $array;
    }
}

if (!function_exists('markupValidate')) {
    function markupValidate($value)
    {
        // Define a regular expression pattern to match the desired formats
        $pattern = '/^[-+]?\d{1,7}(?:\.\d{1,2})?%?$/';
        // Use preg_match to check if the value matches the pattern

        return preg_match($pattern, $value);

    }
}

if (!function_exists('getExceptionLogArr')) {
    function getExceptionLogArr($exception)
    {
        return [
            'message' => $exception->getMessage(), 'line' => $exception->getLine(), 'file' => $exception->getFile()
        ];

    }
}

if (!function_exists('removeThousandSeperator')) {
    function removeThousandSeperator($number)
    {
        return str_replace(',', '', $number);


    }
}

if (!function_exists('checkStringExist')) {
    function checkStringExist($string, $array)
    {
        $contains = false;
        foreach ($array as $element) {
            if (strpos($string, $element) !== false) {
                $contains = true;
                break;
            }
        }
        return $contains;


    }
}
