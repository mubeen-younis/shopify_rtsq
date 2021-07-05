<?php


namespace App\CustomClasses\TmsLogistics;

use App\Http\Traits\ProvidersHelperTrait;
use Illuminate\Support\Str;

class TmsLogisticsCompileOrderWidget
{
    use ProvidersHelperTrait;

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
                $origin = $shipment['origin'] ?? null;
                $textString = '';
                $textString .= $origin ? $this->formatAddressString($key, $origin) : '';
                $service = $shipment['service'];
                $textString .= $service['service_name'] . ' ' . $this->formatPriceString($service);
                $textString .= $this->formatRatingMethod($shipment);

                $textString .= $this->getAccessorialString($service);

                if (isset($origin['is_hazardous']) && $origin['is_hazardous'] == true) {
                    $textString .= $this->getHazmatString();
                }

                $shipWidgetHeading = 'Shipment ' . ($shipmentCount + 1) . ' > Origin & Services';
                $notes[$shipWidgetHeading] = $textString;

                $itemsHeading = 'Shipment ' . ($shipmentCount + 1) . ' > Items';
                $notes[$itemsHeading] = $this->formatItemsString($shipment['items']);

            }
        }

        return $notes;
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
            $ratingStr .= isset($ratingMethod['name']) && !empty($ratingMethod['name']) ? Str::start($ratingMethod['name'], ' | ') : '';
            $ratingStr .= $this->displayRatingMethodServices($ratingMethod);
        }

        return $ratingStr;

    }

    public function formatHazardous($shipment)
    {
        $hazardousStr = '';
        $hazardousMethod = $shipment['hazardous'] ?? '';
        if (isset($hazardousMethod)) {
            $hazardousStr .= isset($hazardousMethod['name']) && !empty($hazardousMethod['name']) ? Str::start($hazardousMethod['name'], ' | ') : '';
            $hazardousStr .= $this->displayRatingMethodServices($hazardousMethod);
        }

        return $hazardousStr;

    }

    // This method will be used to display rating method services if they are present in the array . Mostly it will be displayed in case of average rating method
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
     * Format the accessorials array to string,
     * which will be used to display in the Additional Details
     *
     * @param $value
     *
     * @return string
     */
    public function getAccessorialString($value)
    {
        $accessorials = isset($value['accessorials']) ? $value['accessorials'] : [];

        $deliveryLabels = [
            'R' => 'Residential Delivery',
            'L' => 'Lift Gate Delivery',
            'limitedAccess' => 'Limited Access Delivery',
            'notifyBeforeDelivery' => 'Notify Before Delivery',
            'hazmat' => 'Hazardous Material',
            'special_handling' => 'Additional Handling',
            'resPickup' => 'Residential Pickup',
            'lfgPickup' => 'Lift Gate Pickup',
            'tailgate' => 'Tailgate Delivery',
            'insideDelivery' => 'Inside Delivery'
        ];
        $accessorialsStr = ' | ';

        foreach ($accessorials as $value) {
            if (empty($value))
                continue;
            $accessorialsStr .= $deliveryLabels[trim($value)] . ' | ';
        }
        $accessorialsStr = rtrim($accessorialsStr, ' | ');
        return $accessorialsStr;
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

        $addrString .= preg_replace('/[0-9]+/', '', trim($shipmentId)) == 'd' ? 'Dropship' : 'Warehouse';
        // Adding a separator after shipment type - Warehouse or Dropship
        $addrString .= ' - ';
        $addrString .= isset($address['nickname']) ? $address['nickname'] : 'California';
        // Inserting comma after nickname or type of origin
        $addrString .= ', ';

        $addrString .= !empty($address['city']) ? $address['city'] . ' ' : '';
        $addrString .= isset($address['state']) ? $address['state'] . ' ' : '';
        $addrString .= !empty($address['zip_code']) ? $address['zip_code'] : '';//zipcode
        // Inserting comma before country if it is present
        $addrString .= !empty($address['country']) ? ', ' . $address['country'] : '';//zipcode

        $addrString .= ' | ';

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
            #changed to following
            $priceString .= $value['total_price'] == 0 ? '$00' : '$' . number_format($value['total_price'], 2);
        }
        return $priceString;
    }
}
