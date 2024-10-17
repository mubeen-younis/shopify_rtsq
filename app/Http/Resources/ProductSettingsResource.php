<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Log;

class ProductSettingsResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param \Illuminate\Http\Request $request
     * @return array
     */
    public function toArray($request)
    {
        // Decode the settings field
        $decodedSettings = [];

        Log::info('Request in resource check' . json_encode($request));

        if (!empty($this->settings)) {
            $decodedSettings = jsonDecode($this->settings, true);
        }

        return [
            'id' => $this->id ?? "",
            'name' => $this->name ?? "",
            'variant_id' => $this->variant_id ?? "",
            'source_product_id' => $this->source_product_id ?? "",
            'image_src' => $this->image_src ?? "",
            'product_type' => $this->product_type ?? "",
            'sku' => $this->sku ?? "",
            'nmfc' => $this->nmfc ?? "",

            // Apply removeThousandSeperator on dimensions and weight
            'width' => !empty($this->width) ? removeThousandSeperator($this->width) : "",
            'height' => !empty($this->height) ? removeThousandSeperator($this->height) : "",
            'length' => !empty($this->length) ? removeThousandSeperator($this->length) : "",
            'weight' => !empty($this->weight) ? removeThousandSeperator($this->weight) : "",

            // Convert integer to boolean
            'insurance' => isset($this->insurance) ? (bool)$this->insurance : false,
            'quote_as_ltl' => isset($this->quote_as_ltl) ? (int)$this->quote_as_ltl : 0,
            'freight_class' => $this->freight_class ?? "",
            'quote_as_parcel' => isset($this->quote_as_parcel) ? (int)$this->quote_as_parcel : 0,
            'dropship_enabled' => isset($this->dropship_enabled) ? (bool)$this->dropship_enabled : false,
            'hazardous_enabled' => isset($this->hazardous_enabled) ? (bool)$this->hazardous_enabled : false,

            'dropship_location' => $this->dropship_location ?? "",
            'price' => $this->price ?? "",
            'markup' => $this->markup ?? "",

            // Convert integer to boolean
            'item_ship_as' => $this->item_ship_as ?? false,
            'allow_vertically' => $this->allow_vertically ?? false,
            'pallet_item_ship_as' => $this->pallet_item_ship_as ?? false,
            'pallet_allow_vertically' => $this->pallet_allow_vertically ?? false,

            'store_id' => $this->store_id ?? "",

            // Decode settings and extract offset_days
            'offset_days' => !empty($decodedSettings['offset_days']) ? (int)$decodedSettings['offset_days'] : "",
        ];
    }
}
