<?php

namespace App\Traits;

trait ProductAPIResponses
{

    function error($message, $status)
    {
        return response()->json([
            'errors' => $message
        ], $status);
    }

    protected function ok($message)
    {
        return $this->success($message);
    }

    protected function success($message, $statusCode = 200)
    {
        return response()->json([
            'message' => $message,
            'status' => $statusCode
        ], $statusCode
        );

    }

    protected function data($data, $message, $statusCode = 200)
    {
        return response()->json([
            'data' => $data,
            'message' => $message,
            'status' => $statusCode
        ], $statusCode
        );
    }
}
