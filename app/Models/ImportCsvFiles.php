<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ImportCsvFiles extends Model
{
    use HasFactory;

    protected $table = 'import_csv_files';
    protected $fillable = ['is_import_completed', 'updated_at'];

    public static function saveMappings($request)
    {
        try {
            $mappings = $request['mappings'] ?? [];
            $headers = $request['headers'] ?? [];
            $isFirstRowHeaders = isset($request['is_first_row_headers']) && $request['is_first_row_headers'] == true ? true : false;
            $fileName = $request['file_name'];
            $storeId = $request['store_id'];
            $emailAddress = $request['email_address'];
            $message = 'You will be notified at ' . $emailAddress . ' about import status.';
            $saveData = new self();
            $saveData->uuid = Str::orderedUuid()->toString();
            $saveData->mappings = jsonEncode($mappings);
            $saveData->email_address = $emailAddress;
            $saveData->headers = jsonEncode($headers);
            $saveData->is_first_row_headers = $isFirstRowHeaders;
            $saveData->file_name = $fileName;
            $saveData->store_id = $storeId;
            $saveData->save();
            return arrayOfResponse(false, $message, ['uuid' => $saveData->uuid]);
        } catch (\Exception $exception) {
            Log::info('Mappings Exception ' . jsonEncode($exception->getMessage()));
            return arrayOfResponse(true, 'Something went Wrong');
        }
    }

    public static function getRowByUuid($Uuid)
    {
        return optional(self::join('stores', 'stores.id', 'import_csv_files.store_id')
            ->where('import_csv_files.uuid', $Uuid)
            ->select('import_csv_files.*', 'stores.store_url')
            ->first())->toArray();
    }

    public static function updateStatus($uuid)
    {
        self::where('uuid', $uuid)->update(['is_import_completed' => 1,
            'updated_at' => now()]);
    }
}
