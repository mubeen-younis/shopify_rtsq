<?php

namespace App\Mail;

use App\Constants\Constant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class SupportMail extends Mailable
{
    use Queueable, SerializesModels;

    public $customerInfo = [];

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($customerInfo)
    {
        $this->customerInfo = $customerInfo;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->from($this->customerInfo['email'])
            ->view('email.support_mail');
    }
}
