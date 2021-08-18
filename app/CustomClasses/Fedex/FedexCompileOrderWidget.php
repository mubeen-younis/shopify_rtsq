<?php


namespace App\CustomClasses\Fedex;


use App\Http\Traits\OrderWidgetHelperTrait;

class FedexCompileOrderWidget
{
    use OrderWidgetHelperTrait;

    public static function formatOrderWidgetNotes($shipments, $extraParams)
    {
        return (new self())->makeOrderWidgetNotes($shipments, $extraParams);
    }

    public function makeOrderWidgetNotes($shipments, $extraParams = [])
    {

        $notes = [];
        if (!empty($shipments)) {
            foreach ($shipments as $key => $shipment) {
                $shipmentCount = isset($extraParams['shipment_count']) ? $extraParams['shipment_count'] - 1 : (int)array_search($locId, array_keys($shipments));
                $textString = $this->getNormalCarrierString($key, $shipment);
                $notes = array_merge($notes, $this->finalizeNotes($shipmentCount, $shipment, $textString));
            }
        }
        return $notes;
    }
}
