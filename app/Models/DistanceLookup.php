<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class DistanceLookup extends Model
{
    use HasFactory;

    protected $table = "distance_lookup";

    /**
     * Returns cached distance base data
     * @param $originZip
     * @param $destinationZip
     * @return array
     */
    public static function getDistanceData($originZip, $destinationZip)
    {
        $distanceRows = DistanceLookup::where(['origin_zip' => removeAllSpaces($originZip), 'destination_zip' => removeAllSpaces($destinationZip)])->first();

        if (!blank($distanceRows)) {
            DistanceLookup::where('id', $distanceRows['id'])->increment('lookup_count');
            return $distanceRows->toArray();
        }
        return [];

    }

    /**
     * Insert distance base records DB
     * @param $distanceData
     * @param $combinations
     * @return array
     */
    public static function insertDistanceData($distanceData, $combinations)
    {
        $toBeInserted = [];
        foreach ($combinations as $key => $combination) {
            $distanceElements = $distanceData->rows[$key]->elements ?? [];
            $distance = optional(reset($distanceElements))->distance ?? null;
            if (!blank($distance)) {
                $toBeInserted[] = [
                    'origin_zip' => removeAllSpaces($combination['origin_zip']),
                    'destination_zip' => removeAllSpaces($combination['destination_zip']),
                    'distance_mi' => $distance->text,
                    'distance_m' => $distance->value,
                    'lookup_count' => 1,
                    'created_at' => now(),
                    'updated_at' => now()
                ];
            }
        }

        try {
            if (!empty($toBeInserted)) {
                DistanceLookup::insert($toBeInserted);
            }
        } catch (\Exception|\Throwable $exception) {
            Log::info('Exception on saving distance lookup data ' . jsonEncode(getExceptionLogArr($exception)));
        }
     

        return $toBeInserted;

    }
}
