<?php


namespace App\CustomClasses\UniShippersLtl;

use App\Http\Traits\OrderWidgetHelperTrait;

class UniShippersLtlCompileOrderWidget
{
    use OrderWidgetHelperTrait;

    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public static function formatOrderWidgetNotes($shipments, $extraParams = []): array
    {
        return (new self())->makeOrderWidgetNotes($shipments, $extraParams);
    }

    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public function makeOrderWidgetNotes($shipments, $extraParams): array
    {
        $notes = [];
        if (!empty($shipments)) {
            $packagingDetail = $this->getPalletPackagingDetail($extraParams);
            foreach ($shipments as $key => $shipment) {
                $shipmentCount = (int)array_search($key, array_keys($shipments));
                $textString = $this->get3plCarrierString($key, $shipment);
                $notes = array_merge($notes, $this->finalizeNotes($shipmentCount, $shipment, $textString, $key, $packagingDetail,$extraParams));
            }
        }
        return $notes;
    }


    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public static function formatOrderDetail($shipments, $extraParams): array
    {
        return (new self())->makeOrderDetailArray($shipments, $extraParams);
    }


    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public function makeOrderDetailArray($shipments, $extraParams): array
    {
        if (!empty($shipments)) {
            $packagingDetail = $this->getPalletPackagingDetail($extraParams);
            $newShipments = collect($shipments);
            $final = $newShipments->map(function ($shipment, $key) use ($packagingDetail) {
                // $shipmentCount = (int)array_search($key, array_keys($shipments));
                $origin = $shipment['origin'] ?? null;
                $hazardous = [];
                if (isset($origin['is_hazardous']) && $origin['is_hazardous'] == true) {
                    $hazardous[] = 'Hazardous Material';
                }

                $origin = $origin ? $this->formatAddressString($key, $origin) : '';
                $service = $shipment['service'];
                $serviceName = $service['service_name'] . ' ' . $this->formatPriceString($service);

                $service['product_markup'] = $shipment['origin']['product_markup'] ?? 0;
                $accessorials = $this->getAccessorials($service);
                $accessorials = array_merge($accessorials, $hazardous);
                $items = $this->formatLtlItems($shipment['items'], $key, $packagingDetail);

                $shipment['origin'] = $origin;
                $shipment['service'] = $serviceName;
                $shipment['accessorial'] = $accessorials;
                $shipment['items'] = $items;

                return $shipment;

            });
            return array_values($final->toArray());
        }
        return [];
    }


}
