<?php


namespace App\CustomClasses\CdnLogistics;

use App\Http\Traits\OrderWidgetHelperTrait;
use App\Models\Locations;

class CdnLogisticsCompileOrderWidget
{
    use OrderWidgetHelperTrait;

    public static function formatOrderWidgetNotes($shipments)
    {
        return (new self())->makeOrderWidgetNotes($shipments);
    }

    public function makeOrderWidgetNotes($shipments)
    {
        $notes = [];
        if (!empty($shipments)) {
            foreach ($shipments as $key => $shipment) {
                $shipmentCount = (int)array_search($key, array_keys($shipments));
                $textString = $this->getNormalCarrierString($key,$shipment);
                $notes = array_merge($notes,$this->finalizeNotes($shipmentCount,$shipment,$textString));            }
        }
        return $notes;
    }




}
