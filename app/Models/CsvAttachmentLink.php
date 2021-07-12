<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class CsvAttachmentLink extends Model
{
    use HasFactory;

    protected $table = 'csv_attachment_links';

    public static function saveLink($fileName, $storeId)
    {
        $link = new self();
        $link->uuid = Str::orderedUuid()->toString();
        $link->file_name = $fileName;
        $link->store_id = $storeId;
        $link->is_expired = false;
        $link->save();
        return $link->uuid;
    }
}
