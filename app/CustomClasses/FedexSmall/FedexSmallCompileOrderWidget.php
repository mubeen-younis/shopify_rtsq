<?php


namespace App\CustomClasses\FedexSmall;


use App\Http\Traits\OrderWidgetHelperTrait;
use Illuminate\Support\Facades\Log;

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


    public static function formatOrderDetail($shipments, $extraParams)
    {
        return (new self())->makeOrderDetailArray($shipments, $extraParams);
    }

    public function makeOrderDetailArray($shipments, $extraParams)
    {
        $packagingDetail = $this->getPackagingDetail($extraParams);
        if (!empty($shipments)) {
            $newShipments = collect($shipments);
            $final = $newShipments->map(function ($shipment, $locId) use ($packagingDetail) {
                // $shipmentCount = (int)array_search($locId, array_keys($shipments));
                $origin = $shipment['origin'] ?? null;
                $hazardous = [];
                if (isset($origin['is_hazardous']) && $origin['is_hazardous'] == true) {
                    $hazardous[] = 'Hazardous Material';
                }

                $origin = $origin ? $this->formatAddressString($locId, $origin) : '';
                $service = $shipment['service'];
                $serviceName = $service['service_name'] . ' ' . $this->formatPriceString($service);
                $accessorials = $this->getAccessorials($service);
                $accessorials = array_merge($accessorials, $hazardous);
                $items = $this->formatSmallItems($shipment, $locId, $packagingDetail);

                $shipment['origin'] = $origin;
                $shipment['service'] = $serviceName;
                $shipment['accessorial'] = $accessorials;
                $shipment['items'] = $items;

                return $shipment;

            });
            return array_values($final->toArray());
        }

        Log::info('No shipments found in order_widget_details');
        return [];
    }


}
