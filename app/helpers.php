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

