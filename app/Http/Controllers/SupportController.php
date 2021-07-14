<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\Mail\SupportMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class SupportController extends Controller
{
    public function sendSupportMail(Request $request)
    {
        try {
            Mail::to(Constant::SUPPORT_MAIL)->send(new SupportMail($request->all()));
            return responseContent(arrayOfResponse(false, 'Sent mail to support team! Will get back to you soon.'));

        } catch (\Exception $exception) {
            return responseContent(arrayOfResponse(true, 'Something Went Wrong'));
        }
    }
}
