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
            return [];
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
        return ['provider_id', 'testType', 'store_id', 'store_url', 'installed_provider_id', 'providerRoute'];
    }
}

if (!function_exists('arrayOfResponse')) {
    function arrayOfResponse($error, $message, $data = array())
    {
        return ['error' => $error, 'message' => $message, 'data' => $data];
    }
}
// TODO: Will get From DB
if (!function_exists('WsEndpoint')) {
    function WsEndpoint()
    {
        return "https://eniture-dev3.com/ws/index.php";
    }
}
if (!function_exists('orderWebhookTopics')) {
    function orderWebhookTopics()
    {
        return ['orders/create', 'orders/updated', 'orders/delete'];
    }
}





