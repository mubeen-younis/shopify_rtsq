<?php

namespace App\CustomClasses\CanadaPostSmall;

use App\Constants\Constant;
use App\Http\Traits\OrderWidgetHelperTrait;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;

/**
 * @author
 */
class CanadaPostSmallCompileOrderWidget
{
    use OrderWidgetHelperTrait;

    /**
     * It returns a new instance of the class.
     *
     * @param shipments This is an array of shipment objects.
     * @param extraParams
     *
     * @return The return value is an order notes array.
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

    /**
     * This function takes an array of shipments and an array of extra parameters and returns an array of order details.
     *
     * @param shipments This is an array of the items in the order.
     * @param extraParams
     *
     * @return An array of data.
     */
    public static function formatOrderDetail($shipments, $extraParams)
    {
        return (new self())->makeOrderDetailArray($shipments, $extraParams);
    }

    /**
     * It takes an array of shipments, and returns an array of shipments with the origin, service, accessorials, and items
     * formatted
     *
     * @param shipments
     * @param extraParams
     *
     * @return array
     */
    public function makeOrderDetailArray($shipments, $extraParams)
    {
        $packagingDetail = $this->getPackagingDetail($extraParams);

        if (!empty($shipments)) {
            $newShipments = collect($shipments);
            $final = $newShipments->map(function ($shipment, $locId) use ($packagingDetail) {
                // $shipmentCount = (int)array_search($locId, array_keys($shipments));
                $origin = $shipment['origin'] ?? null;
                $serviceType = $shipment['service']['service_type'] ?? '';
                $hazardous = [];
                if (isset($origin['is_hazardous']) && $origin['is_hazardous'] == true) {
                    $hazardous[] = 'Hazardous Material';
                }

                $origin = $origin ? $this->formatAddressString($locId, $origin) : '';
                $service = $shipment['service'];
                $serviceName = $service['service_name'] . ' ' . $this->formatPriceString($service);

                $service['product_markup'] = $shipment['origin']['product_markup'] ?? 0;
                
                $accessorials = $this->getAccessorials($service);
                $accessorials = array_merge($accessorials, $hazardous);
                $items = $this->formatSmallItems($shipment, $locId, $packagingDetail, $serviceType);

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
     * It takes a shipment, and returns a formatted string of the shipment's items
     *
     * @param shipmentCount The number of shipments in the order.
     * @param shipment The shipment object
     * @param textString This is the string that is being passed to the function.
     * @param locId The location id of the shipment
     * @param packagingDetail
     *
     * @return
     */
    public function finalizeSmallNotes($shipmentCount, $shipment, $textString, $locId, $packagingDetail = [])
    {
        $notes = [];
        $serviceType = $shipment['service']['service_type'] ?? '';
        $shipWidgetHeading = 'Shipment ' . ($shipmentCount + 1) . ' > Origin & Services';
        $notes[$shipWidgetHeading] = $textString;
        $packing = $this->getShipmentBoxes($locId, $packagingDetail, $serviceType);

        if (blank($packing)) {
            $itemsHeading = 'Shipment ' . ($shipmentCount + 1) . ' > Items';
            $notes[$itemsHeading] = $this->formatItemsString($shipment['items']);
            return $notes;
        }

        $shipmentCount = $shipmentCount + 1;

        foreach ($packing as $key => $box) {
            $boxCount = $key + 1;
            $boxHeading = 'Shipment ' . ($shipmentCount) . ' > Box ' . ($boxCount);
            $notes[$boxHeading] = $this->formatBoxString($shipment['items'], $box);
        }

        return $notes;
    }

    /**
     * It takes an array of items, and an array of boxes, and returns an array of items
     *
     * @param shipment array of items
     * @param locId The location ID of the shipment
     * @param packagingDetail
     * @param serviceType This is the service type that is selected by the user.
     */
    public function formatSmallItems($shipment, $locId, $packagingDetail = [], $serviceType = null)
    {
        $packaging = $this->getShipmentBoxes($locId, $packagingDetail, $serviceType);

        if (blank($packaging)) {
            $items = $this->formatItems($shipment['items']);
            return $items;
        }

        $items = $this->formatBoxes($shipment['items'], $packaging);

        return $items;
    }

    /**
     * It takes an array of boxes, and returns an array of boxes
     *
     * @param locId The location id of the order
     * @param packagingDetail
     * @param serviceType "DOM.EP"
     */
    public function getShipmentBoxes($locId, $packagingDetail, $serviceType)
    {
        if (blank($packagingDetail)) {
            return [];
        }

        if ((isset($packagingDetail['error']) && $packagingDetail['error'] == Constant::SEVERE_BOXING_ERROR) ||
            (isset($packagingDetail[$locId]['error']) && $packagingDetail[$locId]['error'] == Constant::SEVERE_BOXING_ERROR)) {
            return [];
        }

        $boxesArr = $packagingDetail[$locId]['canada_post'] ?? $packagingDetail[$locId] ?? [];
        $packagingDetail = Arr::only($boxesArr, ['boxes', 'packed', 'unpacked']);

        return $this->getGroupedItemsOfBoxes($packagingDetail);

    }

}
