<?php

namespace App\Http\Traits;

use App\Constants\Constant;
use App\Http\Controllers\SettingsController;
use App\Models\BoxSizes;
use App\Models\InstalledProviders;
use App\Models\Locations;
use App\Models\PackagingDetail;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * @author Ammar  <ammar@eniture-dev.com>
 * @author Saif  <saif@eniture-dev.com>
 */
trait OrderWidgetHelperTrait
{
    public $deliveryLabels = [
        'R' => 'Residential Delivery',
        'L' => 'Lift Gate Delivery',
        'limitedAccess' => 'Limited Access Delivery',
        'notifyBeforeDelivery' => 'Notify Before Delivery',
        'hazmat' => 'Hazardous Material',
        'special_handling' => 'Additional Handling',
        'resPickup' => 'Residential Pickup',
        'lfgPickup' => 'Lift Gate Pickup',
        'tailgate' => 'Tailgate Delivery',
        'I' => 'Inside Delivery',
        'T' => '',
        'A' => 'Limited Access Delivery',
        'N' => 'Notify Before Delivery',
        //TODO: Need to add for appointment delivery
    ];

    /**
     * @param $notes
     * @param $instProvID
     * @return mixed
     */
    public static function appendSourceForSingleProvShipments($notes, $instProvID, $forOrderDetailPage = false)
    {
        try {
            if (empty($notes)) {
                return $notes;
            }
            /*
          * Ticket#
          * Date May28,2024
          * Added this block of code to show provider name in order widget
           * */

            if ($forOrderDetailPage) {
                foreach ($notes as $key => $note) {
                    //Appending app source name in order widget for order detail page
                    $notes[$key]['source'] = self::getSourceName($instProvID);
                }
                return $notes;

            } else {

                $newNotesWithSourceAppend = [];
                $shipmentCount = 1;

                foreach ($notes as $key => $value) {
                    $newNotesWithSourceAppend[$key] = $value;
                    // Checking if key contains any of the second index which could be e.g Shipment 1 Pallet or Shipment 1 > Box or simple item
                    // We appending the source
                    if (checkStringExist($key, ['Items', 'Pallet', 'Box'])) {
                        $index = self::getStringIndexOfSource($shipmentCount);
                        $newNotesWithSourceAppend[$index] = self::getSourceName($instProvID);
                        $shipmentCount++;
                    }
                }

                return $newNotesWithSourceAppend;

            }


            //////////////---------//////////////////
        } catch (\Exception|\Throwable $exception) {
            return $notes;
        }
    }

    public function get3plCarrierString($key, $shipment, $showServices = true)
    {
        $textString = '';
        $origin = $shipment['origin'] ?? null;

        $textString .= $origin ? $this->formatAddressString($key, $origin) : '';
        $service = $shipment['service'];
        $textString .= $service['service_name'] . ' ' . $this->formatPriceString($service);

        if ($showServices) {
            $textString .= $this->formatRatingMethod($shipment);
        }

        $textString .= $this->getAccessorialString($service);

        if (isset($origin['is_hazardous']) && $origin['is_hazardous'] == true) {
            $textString .= $this->getHazmatString();
        }

        $textString = $this->getProductLevelString($origin, $textString);

        return $textString;
    }

    /**
     * Format the address string
     *
     * @param $address
     *
     * @return string
     */
    public function formatAddressString($shipmentId, $origin)
    {
        $address = $origin;
        $addrString = '';

        $locationId = (int)filter_var($shipmentId, FILTER_SANITIZE_NUMBER_INT);
        $location = Locations::getDropship($locationId);

        $locationType = preg_replace('/[0-9]+/', '', trim($shipmentId));
        $addrString .= $locationType == 'd' ? 'Dropship' : ($locationType == "sl" ? 'Shopify Location' : 'Warehouse');

        // Adding a separator after shipment type - Warehouse or Dropship or Shopify Location
        $addrString .= ' - ';

        //Setting nickname - For shopify location nickname is in origin for dropship or warehouse we are getting from location
        $nickname = !empty($origin['nickname']) ? $origin['nickname'] : (!empty($location['nickname']) ? $location['nickname'] : '');
        $addrString .= !empty($nickname) ? $nickname . ', ' : ' ';

        $addrString .= !empty($address['city']) ? $address['city'] . ' ' : '';
        $addrString .= isset($address['state']) ? $address['state'] . ' ' : '';
        $addrString .= !empty($address['zip_code']) ? $address['zip_code'] : '';//zipcode
        // Inserting comma before country if it is present
        $addrString .= !empty($address['country']) ? ', ' . $address['country'] . ' ' : '';//country


        return $addrString;
    }

    /**
     * Format price string
     *
     * @param $value
     *
     * @return string
     */
    public function formatPriceString($value)
    {
        $priceString = '';
        if (isset($value['total_price'])) {
            $priceString .= $value['total_price'] == 0 ? '$0.00' : '$' . numberFormat($value['total_price']);
        }
        return $priceString;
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
        if (!blank($ratingMethod)) {
            $ratingStr .= !empty($ratingMethod['name']) ? Str::start($ratingMethod['name'], ' | ') : '';
            $ratingStr .= $this->displayRatingMethodServices($ratingMethod);
        }

        return $ratingStr;

    }

    public function displayRatingMethodServices($ratingMethod)
    {
        $ratingServStr = '';
        $ratingMethod['services'] = $ratingMethod['services'] ?? '';
        if (is_array($ratingMethod['services'])) {
            foreach ($ratingMethod['services'] as $service) {
                $ratingServ = $service['service_name'] . ' ' . $this->formatPriceString($service);
                $ratingServStr .= Str::start($ratingServ, ' | ');
            }
        }

        return $ratingServStr;
    }

    /**
     * Format the accessorials array to string,
     * which will be used to display in the Additional Details
     *
     * @param $value
     *
     * @return string
     */
    public function getAccessorialString($serviceDetail)
    {
        $accessorials = isset($serviceDetail['accessorials']) ? $serviceDetail['accessorials'] : [];

        $deliveryLabels = $this->deliveryLabels;
        $accessorialsStr = ' | ';

        foreach ($accessorials as $value) {
            if (empty($value)) {
                continue;
            }
            $value = trim($value);
            // Added For Hold At Terminal
            if ($value == "T") {
                $accessorialsStr .= $serviceDetail['description'] . ' | ';
            } else {
                $accessorialsStr .= $deliveryLabels[$value] . ' | ';
            }
        }
        $accessorialsStr = rtrim($accessorialsStr, ' | ');
        return $accessorialsStr;
    }

    public function getHazmatString()
    {
        return ' | Hazardous Material';
    }

    /**
     * @param $amount
     * @return string
     */
    public function getProductLevelString($origin, $textString = '')
    {
        if (isset($origin['product_markup']) && $origin['product_markup'] != 0) {
            $textString .= " | Product Level Markup $" . $origin['product_markup'];
        }
        return $textString;
    }

    /**
     * @param $key
     * @param $shipment
     * @return string
     */
    public function getNormalCarrierString($key, $shipment)
    {
        $textString = '';
        $origin = $shipment['origin'] ?? null;
        $textString .= $origin ? $this->formatAddressString($key, $origin) : '';
        $service = $shipment['service'];
        $textString .= $service['service_name'] . ' ' . $this->formatPriceString($service);
        $textString .= $this->getAccessorialString($service);
        if (isset($origin['is_hazardous']) && $origin['is_hazardous'] == true) {
            $textString .= $this->getHazmatString();
        }

        if (!empty($service['quote_id'])) {
            $textString .= " | Quote ID : " . $service['quote_id'];
        }

        $textString = $this->getProductLevelString($origin, $textString);


        return $textString;
    }

    /**
     * @param $shipmentCount
     * @param $shipment
     * @param $textString
     * @param $locId
     * @param $packagingDetail
     * @param $extraParams
     * @return mixed
     */
    public function finalizeNotes(
        $shipmentCount,
        $shipment,
        $textString,
        $locId = null,
        $packagingDetail = null,
        $extraParams = []
    )
    {
        $notes = [];
        $shipmentCount = $shipmentCount + 1;
        $installedProviderID = $extraParams['installed_provider_id'] ?? null;
        $shipWidgetHeading = 'Shipment ' . $shipmentCount . ' > Origin & Services';
        $notes[$shipWidgetHeading] = $textString;

        /*For Pallet Packaging*/
        $packing = null;
        if (!blank($locId) && !blank($packagingDetail)) {
            $packing = $this->getShipmentPallets($locId, $packagingDetail);
        }

        if (blank($packing)) {
            $itemsHeading = 'Shipment ' . $shipmentCount . ' > Items';
            $notes[$itemsHeading] = $this->formatItemsString($shipment['items']);
        }
        ///-----///////

        if (!empty($packing)) {
            foreach ($packing as $key => $box) {
                $boxCount = $key + 1;
                $boxHeading = 'Shipment ' . ($shipmentCount) . ' > Pallet ' . ($boxCount);
                $notes[$boxHeading] = $this->formatPalletString($shipment['items'], $box);
            }
        }


        //Appedning source for order widget
        $notes = self::appendSourceForOrderWidgetShopify($notes, $installedProviderID, $shipmentCount);

        return $notes;
    }

    public function getShipmentPallets($locId, $packagingDetail)
    {
        if (blank($packagingDetail)) {
            return [];
        }
        if ((isset($packagingDetail['error']) && $packagingDetail['error'] == Constant::SEVERE_BOXING_ERROR) ||
            (isset($packagingDetail[$locId]['error']) && $packagingDetail[$locId]['error'] == Constant::SEVERE_BOXING_ERROR)) {
            return [];
        }
        $packagingDetail = Arr::only($packagingDetail[$locId], ['boxes', 'packed', 'unpacked']);
        return $this->getGroupedItemsOfBoxes($packagingDetail ?? []);

    }

    public function getGroupedItemsOfBoxes($packagingDetail)
    {
        if (blank($packagingDetail)) {
            return [];
        }
        unset($packagingDetail['boxes']);
        foreach ($packagingDetail as $key => $binData) {
            if ($key == "packed") {
                foreach ($binData as $boxKey => $boxDetail) {
                    $items = $this->groupedItems($boxDetail['items']);
                    $packagingDetail['packed'][$boxKey]['items'] = $items;
                }
            }
        }
        $flattedArr = collect($packagingDetail)->flatten(1)->toArray();
        data_set($flattedArr, '*.items.*.quantity', 1, $overwrite = false);
        return $flattedArr;
    }

    public function groupedItems($items)
    {
        $itemsAfterGrouping = [];
        $groupedItems = collect($items)->groupBy('id')->all();
        foreach ($groupedItems as $item) {
            $itemDetail = $item[0];
            $quantity = count($item);
            $itemDetail['quantity'] = $quantity;
            $itemsAfterGrouping[] = $itemDetail;
        }
        return $itemsAfterGrouping;
    }

    /**
     * Format Items to string
     *
     * @param $items
     *
     * @return string
     */
    public function formatItemsString($items)
    {
        $itemsStr = '';
        foreach ($items as $key1 => $item) {
            $itemsStr .= $item['quantity'] . ' x ' . addslashes($item['name']) . ' | ';
        }
        $itemsStr = rtrim($itemsStr, ' | ');
        return $itemsStr;
    }

    /**
     * Format Box String
     * @param $items
     * @param $box
     */
    public function formatPalletString($items, $boxAndPackedItems)
    {
        $boxString = '';
        $itemsStr = '';
        $box = $boxAndPackedItems['pallet_data'] ?? '';
        $packedItems = $boxAndPackedItems['items'] ?? '';
        $nickname = $this->getBoxNickname($box, $packedItems, $items);
        $boxString .= 'Nickname: ' . $nickname . ' | ';
        $boxType = isset($box['box_type']) && !empty($box['box_type']) ? $box['box_type'] : '';
        if ((blank($box['d']) || $box['d'] == 0) ||
            (blank($box['w']) || $box['w'] == 0) ||
            (blank($box['h']) || $box['h'] == 0)) {
            $boxString .= 'Type: Weight Based | ';
        } else {
            if (!blank($boxType)) {
                $boxString .= 'Type: ' . $boxType . ' | ';
            }
            $boxString .= 'Size: ' . $box['d'] . ' x ' . $box['w'] . ' x ' . $box['h'];
        }
        foreach ($packedItems as $packedItem) {
            $itemName = $this->getItemName($items, $packedItem['id']);
            $itemQuantity = isset($packedItem['quantity']) ? $packedItem['quantity'] : (isset($packedItem['q']) ? $packedItem['q'] : 1);
            $itemsStr .= ' | ' . $itemQuantity . ' x ' . $itemName;
        }
        $boxString .= $itemsStr;
        return $boxString;
    }

    public function getBoxNickname($box, $packedItems, $items)
    {
        if ($box['id'] == "own_package") {
            $boxName = $this->getItemName($items, $packedItems[0]['id']);
            return $boxName == "Default Title" ? 'Box' : $boxName;
        }
        $boxName = BoxSizes::getBoxNickname($box['id']);
        return $boxName ?? 'Box';
    }

    public function getItemName($items, $packedItemId)
    {
        $itemName = collect($items)->where('id', $packedItemId)->first();
        $itemName = $itemName['name'] ?? "Default Title";
        return $itemName;
    }

    public static function appendSourceForOrderWidgetShopify($notes, $installedProviderID, $shipmentCount)
    {
        if (!empty($installedProviderID)) {
            $index = self::getStringIndexOfSource($shipmentCount);
            $notes[$index] = self::getSourceName($installedProviderID);
        }
        return $notes;
    }

    /**
     * @param $shipmentCount
     * @return string
     */
    public static function getStringIndexOfSource($shipmentCount)
    {
        $space = str_repeat(" ", $shipmentCount);
        return "Source " . $space;
        //return "Shipment " . $shipmentCount . " > Source";
    }

    /**
     * @param $instProvId
     * @return string
     */
    public static function getSourceName($instProvId)
    {
        return InstalledProviders::getProvNameByInstProviderId($instProvId) . ' - Real Time Shipping Quotes';
    }

    /**
     * @param $serviceDetail
     * @return array
     */
    public function getAccessorials($serviceDetail): array
    {
        $accessorials = isset($serviceDetail['accessorials']) ? $serviceDetail['accessorials'] : [];

        $deliveryLabels = $this->deliveryLabels;

        $accessorial = [];
        foreach ($accessorials as $value) {
            if (empty($value)) {
                continue;
            }
            $value = trim($value);
            // Added For Hold At Terminal
            if ($value == "T") {
                $accessorial[] = $serviceDetail['description'];
            } else {
                $accessorial[] = $deliveryLabels[trim($value)];
            }
        }

        //Added for product level markup
        if (isset($serviceDetail['product_markup']) && $serviceDetail['product_markup'] != 0) {
            $accessorial[] = "Product Level Markup $" . $serviceDetail['product_markup'];
        }

        return $accessorial;
    }

    /**
     * @param $shipment
     * @param $locId
     * @param $packagingDetail
     * @return array
     */
    public function formatSmallItems($shipment, $locId, $packagingDetail = []): array
    {
        $packaging = $this->getShipmentBoxes($locId, $packagingDetail);
        if (blank($packaging)) {
            $items = $this->formatItems($shipment['items']);
            return $items;
        }
        $items = $this->formatBoxes($shipment['items'], $packaging);
        return $items;

    }

    public function getShipmentBoxes($locId, $packagingDetail)
    {
        if (blank($packagingDetail)) {
            return [];
        }
        if ((isset($packagingDetail['error']) && $packagingDetail['error'] == Constant::SEVERE_BOXING_ERROR) ||
            (isset($packagingDetail[$locId]['error']) && $packagingDetail[$locId]['error'] == Constant::SEVERE_BOXING_ERROR)) {
            return [];
        }
        return $this->getGroupedItemsOfBoxes($packagingDetail[$locId] ?? []);

    }

    /**
     * @param $items
     * @return array
     */
    public function formatItems($items): array
    {
        $itemsArr = [];
        foreach ($items as $item) {
            $itemsArr[] = $item['quantity'] . ' x ' . addslashes($item['name']);
        }

        return $itemsArr;
    }

    // This method will be used to display rating method services if they are present in the array . Mostly it will be displayed in case of average rating method

    /**
     * @param $items
     * @param $boxes
     * @return array
     */
    public function formatBoxes($items, $boxes): array
    {
        $formattedBoxes = [];
        $boxCount = 0;
        foreach ($boxes as $box) {
            $boxCount++;
            $binData = $box['bin_data'];
            // $formattedBoxes[] = 'Box ' . $boxCount . ': ' . $binData['d'] . ' x ' . $binData['w'] . ' x ' . $binData['h'];
            $formattedBoxes[] = $this->formatBoxString($items, $box);
        }
        return $formattedBoxes;
    }

    /**
     * Format Box String
     * @param $items
     * @param $box
     */
    public function formatBoxString($items, $boxAndPackedItems)
    {
        $boxString = '';
        $itemsStr = '';
        $box = $boxAndPackedItems['bin_data'] ?? '';
        $packedItems = $boxAndPackedItems['items'] ?? '';
        $nickname = $this->getBoxNickname($box, $packedItems, $items);
        $boxString .= 'Nickname: ' . $nickname . ' | ';
        if ((blank($box['d']) || $box['d'] == 0) ||
            (blank($box['w']) || $box['w'] == 0) ||
            (blank($box['h']) || $box['h'] == 0)) {
            $boxString .= 'Weight Based';
        } else {
            $boxString .= 'Size: ' . $box['d'] . ' x ' . $box['w'] . ' x ' . $box['h'];
        }
        foreach ($packedItems as $packedItem) {
            $itemName = $this->getItemName($items, $packedItem['id']);
            $itemQuantity = isset($packedItem['quantity']) ? $packedItem['quantity'] : (isset($packedItem['q']) ? $packedItem['q'] : 1);
            $itemsStr .= ' | ' . $itemQuantity . ' x ' . $itemName;
        }
        $boxString .= $itemsStr;
        return $boxString;
    }

    /**
     * Formats Ltl Items After Pallet Packaging Feature
     * @param $items
     * @param $locId
     * @param $packagingDetail
     * @param $serviceType
     * @return array
     */
    public function formatLtlItems($items, $locId, $packagingDetail = [], $serviceType = null)
    {
        $packaging = $this->getShipmentPallets($locId, $packagingDetail);
        if (blank($packaging)) {
            $items = $this->formatItems($items);
            return $items;
        }

        $items = $this->formatPallets($items, $packaging);
        return $items;
    }

    /**
     * @param $items
     * @param $pallets
     * @return array
     */
    public function formatPallets($items, $pallets): array
    {
        $formattedPallets = [];
        $palletCount = 0;
        foreach ($pallets as $pallet) {
            $palletCount++;
            $binData = $pallet['pallet_data'];
            // $formattedPallets[] = 'Box ' . $palletCount . ': ' . $binData['d'] . ' x ' . $binData['w'] . ' x ' . $binData['h'];
            $formattedPallets[] = $this->formatPalletString($items, $pallet);
        }
        return $formattedPallets;
    }

    /**
     * @param $shipmentCount
     * @param $shipment
     * @param $textString
     * @param $locId
     * @param $packagingDetail
     * @param $installedProviderID
     * @return mixed
     */
    public function finalizeSmallNotes(
        $shipmentCount,
        $shipment,
        $textString,
        $locId,
        $packagingDetail = [],
        $installedProviderID = null
    )
    {
        $notes = [];
        $shipmentCount = $shipmentCount + 1;
        $shipWidgetHeading = 'Shipment ' . $shipmentCount . ' > Origin & Services';
        $notes[$shipWidgetHeading] = $textString;
        $packing = $this->getShipmentBoxes($locId, $packagingDetail);

        if (blank($packing)) {
            $itemsHeading = 'Shipment ' . $shipmentCount . ' > Items';
            $notes[$itemsHeading] = $this->formatItemsString($shipment['items']);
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

    public function getPackagingDetail($extraParams)
    {
        if (isset($extraParams['packaging_id']) && !blank($extraParams['packaging_id'])) {
            $packagingDetail = PackagingDetail::getPackagingDataById($extraParams['packaging_id']);
            if (blank($packagingDetail)) {
                return [];
            }
            return jsonDecode($packagingDetail['packaging_detail'], true);
        }
        return [];
    }

    public function getPalletPackagingDetail($extraParams)
    {
        if (isset($extraParams['packaging_id']) && !blank($extraParams['packaging_id'])) {
            $packagingDetail = PackagingDetail::getPalletPackagingDataById($extraParams['packaging_id']);
            if (blank($packagingDetail)) {
                return [];
            }
            return jsonDecode($packagingDetail['pallet_packaging_detail'], true);
        }
        return [];
    }

    /**
     * The function is for order detail widget on order page
     * @param $orderWidgetDataDb
     * @param $shipmentsData
     * @return array|null
     */
    public function getMultiProviderOrderWidgetData($orderWidgetDataDb, $shipmentsData)
    {
        $multiProviderData = $shipmentsData['multi_provider_order_widget'] ?? [];
        if (blank($multiProviderData)) {
            return null;
        }
        $notes = [];
        $shipmentCount = 0;
        foreach ($multiProviderData as $instProvId => $provShipments) {

            $providerClass = ProvidersHelperTrait::getProviderClassByInsProvId($instProvId);
            if (blank($providerClass)) {
                return null;
            }

            foreach ($provShipments as $locId => $shipment) {
                $shipments = [];
                $shipmentCount = $shipmentCount + 1;
                $shipments[$locId] = $shipment;
                $extraParams = [
                    'packaging_id' => $orderWidgetDataDb['packaging_id'] ?? null,
                    'shipment_count' => $shipmentCount
                ];

                //Appending installed provider ID to show installed provider
                $extraParams['installed_provider_id'] = $instProvId;

                $providerData = $providerClass::getProviderOrderWidgetData($shipments, $extraParams);

                if (!blank($providerData)) {
                    //Appending app source name in order widget
                    // $providerData = self::appendSourceNameInOrderWidgetForMultiProvider($shipmentCount, $instProvId, $providerData);
                    $notes = array_merge($notes, $providerData);
                }

            }
        }

        return $notes;
    }

    /**
     *  The function is for order detail page on More actions > Order detail page
     * @param $orderWidgetDataDb
     * @param $shipmentsData
     * @return array
     */
    public function getMultiProviderOrderDetails($orderWidgetDataDb, $shipmentsData)
    {
        $multiProviderData = $shipmentsData['multi_provider_order_widget'] ?? [];
        if (blank($multiProviderData)) {
            return [];
        }

        $details = [];
        $shipmentCount = 0;

        foreach ($multiProviderData as $instProvId => $provShipments) {
            $providerClass = ProvidersHelperTrait::getProviderClassByInsProvId($instProvId);

            if (blank($providerClass)) {
                return [];
            }

            foreach ($provShipments as $locId => $shipment) {
                $shipments = [];
                $shipmentCount = $shipmentCount + 1;
                $shipments[$locId] = $shipment;


                $extraParams = [
                    'packaging_id' => $orderWidgetDataDb['packaging_id'] ?? null,
                    'shipment_count' => $shipmentCount
                ];

                $providerData = $providerClass::getProviderOrderDetails($shipments, $extraParams);

                if (!blank($providerData)) {
                    $firstKey = array_key_first($providerData);
                    //Appending Provider name as a source in order detail page
                    $providerData[$firstKey] = self::appendSourceNameInOrderWidgetForMultiProvider($shipmentCount,
                        $instProvId, $providerData[$firstKey], true);
                    $details = array_merge($details, $providerData);
                }

            }
        }

        return $details;
    }

    /**
     * @param $shipmentCount
     * @param $instProvId
     * @param $notesData
     * @return mixed
     */
    public static function appendSourceNameInOrderWidgetForMultiProvider(
        $shipmentCount,
        $instProvId,
        $notesData,
        $forOrderDetailPage = false
    )
    {
        /*
          * Ticket#
          * Date May28,2024
          * Added this block of code to show provider name in order widget for multi shipment
          * */
        $index = $forOrderDetailPage ? "source" : self::getStringIndexOfSource($shipmentCount);
        $notesData[$index] = self::getSourceName($instProvId);
        return $notesData;
    }

    /**
     * @param $orderWidgetDataDb
     * @return false|mixed
     */
    public function getOrderWidgetDetails($orderWidgetDataDb)
    {
        $orderWidgetDataIndex = $orderWidgetDataDb['order_widget_data'] ?? null;

        if (blank($orderWidgetDataIndex)) {
            Log::info('No order widget data found in the order_widget_index - column' . json_encode($orderWidgetDataDb));
            return false;
        }

        $orderWidgetDataIndex = jsonDecode($orderWidgetDataIndex, true);

        return $orderWidgetDataIndex['order_widget_details'] ?? false;
    }


    /**
     * @param $orderWidgetData
     * @return string
     */
    public function getProviderClass($orderWidgetData): string
    {
        $provider = InstalledProviders::getRouteIdByInstProviderId($orderWidgetData['installed_provider_id']);
        $providerClass = SettingsController::getProviderClass($provider);
        if (!class_exists($providerClass)) {
            Log::info('Class Not Found - Order Widget Request' . $providerClass);
            return false;
        }
        return $providerClass;
    }
}
