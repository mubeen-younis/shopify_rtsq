<?php

namespace App\CustomClasses\FreightQuoteChr;

use App\Http\Traits\OrderWidgetHelperTrait;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class FreightQuoteChrCompileOrderWidget
{
    use OrderWidgetHelperTrait;

    /**
     * It returns a new instance of the class that formats the order widget details.
     *
     * @param shipments This is an array of shipment objects.
     * @param extraParams
     *
     * @return The return value is a string.
     */
    public static function formatOrderWidgetNotes($shipments, $extraParams = [])
    {
        return (new self())->makeOrderWidgetNotes($shipments, $extraParams);
    }

    /**
     * It creates a note for each shipment.
     *
     * @param shipments array of shipments
     * @param extraParams
     *
     * @return An array of notes.
     */
    public function makeOrderWidgetNotes($shipments, $extraParams)
    {
        $notes = [];

        Log::info('Order widget shipments ' . jsonEncode($shipments));


        if (!empty($shipments)) {
            $packagingDetail = $this->getPalletPackagingDetail($extraParams);
            foreach ($shipments as $key => $shipment) {
                $shipmentCount = (int)array_search($key, array_keys($shipments));
                $textString = $this->get3plCarrierString($key, $shipment);
                $notes = array_merge($notes, $this->finalizeNotes($shipmentCount, $shipment, $textString, $key, $packagingDetail,$extraParams));
            }
        }
        Log::info('Order widget notes ' . jsonEncode($notes));

        return $notes;
    }

    /**
     * This function takes an array of shipments and an array of extra parameters and returns an array of order details.
     * @param shipments
     * @param extraParams
     *
     * @return An array of data.
     */
    public static function formatOrderDetail($shipments, $extraParams)
    {
        return (new self())->makeOrderDetailArray($shipments, $extraParams);
    }

    /**
     * It takes an array of shipments, and returns an array of shipments with the origin, service, accessorials, and items formatted
     *
     * @param shipments array of shipments
     * @param extraParams
     */
    public function makeOrderDetailArray($shipments, $extraParams)
    {
        if (!empty($shipments)) {
            $packagingDetail = $this->getPalletPackagingDetail($extraParams);
            $newShipments = collect($shipments);

            $final = $newShipments->map(function ($shipment, $key) use ($packagingDetail) {
                $origin = $shipment['origin'] ?? null;
                $hazardous = $truckload = [];
                $isTruckloadService = isset($shipment['truckload_service']) && $shipment['truckload_service'] ?? false;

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

                $shipment['quote_ids'] = $this->getQuoteIds($shipment);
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


    /**
     * @param $shipment
     * @return false|mixed|string
     */
    public function getQuoteIds($shipment)
    {
        try {
            $quoteIds = "";
            if (isset($shipment['rating_method'])) {

                foreach ($shipment['rating_method']['services'] as $key => $service) {
                    $quoteIds .= $service['quote_id'] . ' | ';
                }
                $quoteIds = substr($quoteIds, 0, -3);
            } elseif (isset($shipment['truckload_service']) && isset($shipment['service']['quote_id'])) {
                $quoteIds = $shipment['service']['quote_id'];
            }

            return $quoteIds;
        } catch (\Exception $exception) {
            return "";
        }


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
        $truckLoadService = $shipment['truckload_service'] ?? false;

        if (isset($ratingMethod) && !empty($ratingMethod)) {
            $ratingStr .= $this->displayRatingMethodServices($ratingMethod);
        }

        if ($truckLoadService) {
            $ratingStr .= $this->displayTruckLoadQuoteID($shipment);
        }
        return $ratingStr;
    }

    // This method will be used to display rating method services if they are present in the array .
    public function displayRatingMethodServices($ratingMethod)
    {
        $ratingServStr = '';
        $ratingMethod['services'] = $ratingMethod['services'] ?? '';
        if (is_array($ratingMethod['services'])) {
            $ratingServStr = ' | Quote ID :';
            foreach ($ratingMethod['services'] as $key => $service) {
                $ratingServ = $service['quote_id'];
                $ratingServStr .= $key == 0 ? $ratingServ : Str::start($ratingServ, ' | ');
            }
        }
        return $ratingServStr;
    }

    /**
     * @param $shipment
     * @return string
     */
    public function displayTruckLoadQuoteID($shipment)
    {
        return isset($shipment['service']['quote_id']) ? ' | Quote ID : ' . $shipment['service']['quote_id'] : '';
    }

}
