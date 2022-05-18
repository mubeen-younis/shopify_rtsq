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
<<<<<<< Updated upstream
        return $this->from(Constant::SUPPORT_MAIL)
            ->subject('Csv attachment link mail')
=======
        return $this->from(Constant::SUPPORT_MAIL,Constant::SUPPORT_MAIL_NAME)
            ->subject('Here is the link to the CSV File you requested')
>>>>>>> Stashed changes
            ->view('email.csv_attachment_link');
    }
}
