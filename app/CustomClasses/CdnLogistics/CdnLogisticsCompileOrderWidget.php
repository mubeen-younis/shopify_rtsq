<?php


namespace App\CustomClasses\CdnLogistics;

use App\Http\Traits\OrderWidgetHelperTrait;
use App\Models\Locations;
use Illuminate\Support\Facades\Log;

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
                $textString = $this->getNormalCarrierString($key, $shipment);
                $notes = array_merge($notes, $this->finalizeNotes($shipmentCount, $shipment, $textString));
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
        if (!empty($shipments)) {
            $newShipments = collect($shipments);
            $final = $newShipments->map(function ($shipment, $key) {
                // $shipmentCount = (int)array_search($key, array_keys($shipments));
                $origin = $shipment['origin'] ?? null;
                $hazardous = [];
                if (isset($origin['is_hazardous']) && $origin['is_hazardous'] == true) {
                    $hazardous[] = 'Hazardous Material';
                }

                $origin = $origin ? $this->formatAddressString($key, $origin) : '';
                $service = $shipment['service'];
                $serviceName = $service['service_name'] . ' ' . $this->formatPriceString($service);
                $accessorials = $this->getAccessorials($service);
                $accessorials = array_merge($accessorials, $hazardous);
                $items = $this->formatItems($shipment['items']);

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
