<?php

namespace App\Mail;

use App\Constants\Constant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class CsvAttachmentlinkMail extends Mailable
{
    use Queueable, SerializesModels;

    public $link;
    public $storeUrl;

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($link, $storeUrl)
    {
        $this->link = $link;
        $this->storeUrl = $storeUrl;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->from(Constant::SUPPORT_MAIL, Constant::SUPPORT_MAIL_NAME)
            ->subject('Here is the link to the CSV File you requested')
            ->view('email.csv_attachment_link');
    }
}
