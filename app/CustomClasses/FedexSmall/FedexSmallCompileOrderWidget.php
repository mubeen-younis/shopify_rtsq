<?php


namespace App\CustomClasses\FedexSmall;


use App\Http\Traits\OrderWidgetHelperTrait;

class FedexSmallCompileOrderWidget
{
    use OrderWidgetHelperTrait;

    public static function formatOrderWidgetNotes($shipments, $extraParams = [])
    {
        return (new self())->makeOrderWidgetNotes($shipments, $extraParams);
    }

    public function makeOrderWidgetNotes($shipments, $extraParams)
    {
        $notes = [];
        $packagingDetail = $this->getPackagingDetail($extraParams);
        if (!empty($shipments)) {
            foreach ($shipments as $locId => $shipment) {
                $shipmentCount = isset($extraParams['shipment_count']) ? $extraParams['shipment_count'] - 1 : (int)array_search($locId, array_keys($shipments));
                $textString = $this->getNormalCarrierString($locId, $shipment);
                $notes = array_merge($notes, $this->finalizeSmallNotes($shipmentCount, $shipment, $textString, $locId, $packagingDetail));
            }
        }
        return $notes;
    }
}
