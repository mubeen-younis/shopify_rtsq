<?php


namespace App\CustomClasses\TmsLogistics;

use App\Http\Traits\OrderWidgetHelperTrait;

class TmsLogisticsCompileOrderWidget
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
                $textString = $this->get3plCarrierString($key,$shipment);
                $notes = array_merge($notes,$this->finalizeNotes($shipmentCount,$shipment,$textString));
            }
        }
        return $notes;
    }



}
