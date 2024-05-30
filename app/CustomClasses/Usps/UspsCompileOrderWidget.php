<?php

namespace App\CustomClasses\Usps;

use App\Constants\Constant;
use App\Http\Traits\OrderWidgetHelperTrait;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class UspsCompileOrderWidget
{
    use OrderWidgetHelperTrait;

    /**
     * @param $shipments
     * @param array $extraParams
     * @return array
     */
    public static function formatOrderWidgetNotes($shipments, $extraParams = [])
    {
        return (new self())->makeOrderWidgetNotes($shipments, $extraParams);
    }

    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public function makeOrderWidgetNotes($shipments, $extraParams)
    {
        $notes = [];
        $packagingDetail = $this->getPackagingDetail($extraParams);
        $installedProviderID = $extraParams['installed_provider_id'] ?? null;
        if (!empty($shipments)) {
            foreach ($shipments as $locId => $shipment) {
                $shipmentCount = isset($extraParams['shipment_count']) ? $extraParams['shipment_count'] - 1 : (int)array_search($locId, array_keys($shipments));
                $textString = $this->getNormalCarrierString($locId, $shipment);
                $notes = array_merge($notes, $this->finalizeSmallNotes($shipmentCount, $shipment, $textString, $locId, $packagingDetail, $installedProviderID));
            }
        }
        return $notes;
    }

    /**
     * @param $shipments
     * @param $extraParams
     * @return array
     */
    public static function formatOrderDetail($shipments, $extraParams)
    {
        return (new self())->makeOrderDetailArray($shipments, $extraParams);
    }

    /**
     * @param $shipments
     * @param $extraParams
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
     * Overiding Order WIdget Helper Trait method
     * @param $shipmentCount
     * @param $shipment
     * @param $textString
     * @param $locId
     * @param array $packagingDetail
     * @return array
     */
    public function finalizeSmallNotes($shipmentCount, $shipment, $textString, $locId, $packagingDetail = [], $installedProviderID = null)
    {
        $notes = [];
        $shipmentCount = $shipmentCount + 1;
        $serviceType = $shipment['service']['service_type'] ?? '';
        $shipWidgetHeading = 'Shipment ' . $shipmentCount . ' > Origin & Services';
        $notes[$shipWidgetHeading] = $textString;
        $packing = $this->getShipmentBoxes($locId, $packagingDetail, $serviceType);

        if (blank($packing)) {
            $itemsHeading = 'Shipment ' . $shipmentCount . ' > Items';
            $notes[$itemsHeading] = $this->formatItemsString($shipment['items']);
            return $notes;
        }

        if (!blank($packing)) {
            foreach ($packing as $key => $box) {
                $boxCount = $key + 1;
                $boxHeading = 'Shipment ' . ($shipmentCount) . ' > Box ' . ($boxCount);
                $notes[$boxHeading] = $this->formatBoxString($shipment['items'], $box);
            }
        }


        //Appedning source for order widget
        $notes = self::appendSourceForOrderWidgetShopify($notes, $installedProviderID, $shipmentCount);
        return $notes;

    }

    /**
     * Overiding Order WIdget Helper Trait method
     * @param $shipment
     * @param $locId
     * @param array $packagingDetail
     * @return array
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
     * Overiding Order WIdget Helper Trait method
     * @param $locId
     * @param $packagingDetail
     * @param $serviceType
     * @return array|mixed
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
        if ($serviceType == "UFLAT") {
            return $this->getGroupedItemsOfBoxes($packagingDetail[$locId]['UFLAT'] ?? []);
        }
        if ($serviceType == "UMEB") {
            if (isset($packagingDetail[$locId]['UMEB'])) {
                return $this->getGroupedItemsOfBoxes($packagingDetail[$locId]['UMEB'] ?? []);
            } elseif (isset($packagingDetail[$locId]['customBoxes'])) {
                return $this->getGroupedItemsOfBoxes($packagingDetail[$locId]['customBoxes'] ?? []);
            }
        }
        if ($serviceType == "UPMB") {
            if (isset($packagingDetail[$locId]['UPMB'])) {
                return $this->getGroupedItemsOfBoxes($packagingDetail[$locId]['UPMB'] ?? []);
            } elseif (isset($packagingDetail[$locId]['customBoxes'])) {
                return $this->getGroupedItemsOfBoxes($packagingDetail[$locId]['customBoxes'] ?? []);
            }

        }
        if ($serviceType == "customBoxes") {
            return $this->getGroupedItemsOfBoxes($packagingDetail[$locId]['customBoxes'] ?? []);
        }

        return [];

    }

}
