<?php


namespace App\CustomClasses\Tql;

use App\Http\Traits\OrderWidgetHelperTrait;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class TqlCompileOrderWidget
{
    use OrderWidgetHelperTrait;

    public static function formatOrderWidgetNotes($shipments, $extraParams = [])
    {
        return (new self())->makeOrderWidgetNotes($shipments, $extraParams);
    }

    public function makeOrderWidgetNotes($shipments, $extraParams)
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


    public static function formatOrderDetail($shipments, $extraParams)
    {
        return (new self())->makeOrderDetailArray($shipments, $extraParams);
    }


    public function makeOrderDetailArray($shipments, $extraParams)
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
                $shipment['quote_ids'] = $this->getQuoteIds($shipment['rating_method']);
                $shipment['origin'] = $origin;
                $shipment['service'] = $serviceName;
                if (!blank($accessorials)) {
                    $shipment['accessorial'] = $accessorials;
                }
                $shipment['items'] = $items;
                unset($shipment['rating_method']);
                return $shipment;

            });
            return array_values($final->toArray());
        }

        Log::info('No shipments found in order_widget_details');
        return [];
    }

    public function getQuoteIds($ratingServices)
    {
        $quoteIds = "";
        foreach ($ratingServices['services'] as $key => $service) {
            $quoteIds .= $service['quote_id'] . ' | ';
        }
        return substr($quoteIds, 0, -3);
    }

    /**
     * Format Rating method to string
     *
     * @param $items
     *
     * @return string
     */
    public function formatRatingMethod($shipment)
    {
        $ratingStr = '';
        $ratingMethod = $shipment['rating_method'] ?? '';
        if (isset($ratingMethod)) {
            $ratingStr .= $this->displayRatingMethodServices($ratingMethod);
        }
        return $ratingStr;
    }

    // This method will be used to display rating method services if they are present in the array .
    public function displayRatingMethodServices($ratingMethod)
    {
        $ratingServStr = '';
        $ratingMethod['services'] = $ratingMethod['services'] ?? '';
        if (is_array($ratingMethod['services'])) {
            foreach ($ratingMethod['services'] as $service) {
                $ratingServ = $service['quote_id'];
                $ratingServStr .= Str::start($ratingServ, ' | ');
            }
        }
        return $ratingServStr;
    }


}
