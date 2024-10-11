<?php

namespace App\Models;

use App\CustomClasses\Smarty\CheckAddress;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class ResidentialSettings extends Model
{
    use HasFactory;

    public $isResidential = false;

    protected $fillable = ['store_id'];

    public static function getSettings($storeId)
    {
        return optional(ResidentialSettings::where('store_id', $storeId)->first())->toArray();
    }

    public static function saveSettings($request, $reSettings)
    {
        try {
            $storeId = $request['store_id'];
            $storeWhere = ['store_id' => $storeId];
            $settings = self::firstOrNew($storeWhere);
            $settings->store_id = $storeId;
            $settings->settings = !empty($reSettings) ? jsonEncode($reSettings) : jsonEncode([]);
            $settings->updated_at = now();
            $settings->save();
            return responseContent(arrayOfResponse(false, 'Address type settings saved successfully', ['settings_id' => $settings->store_id]));
        } catch (\Exception $exception) {
            Log::info('Db Exception ' . jsonEncode($exception->getMessage()));
            return responseContent(arrayOfResponse(true, $exception->getMessage()));
        }

    }

    public static function autoDetectResidential($residentialSettings, $destination, $shop)
    {
        if (empty($residentialSettings) || !isset($residentialSettings['residential_delivery_auto_detect'])) {
            return false;
        }

        $residentialAddress = false;
        if ($residentialSettings['residential_delivery_auto_detect']) {
            //    Check if auto-detect residential is on
            $residentialAddress = self::checkAddressStatusFromSmarty($residentialSettings, $destination, $shop);

        }

        return $residentialAddress;
    }

    /**
     * Checks streeet address from smarty is it residential or commercial
     * @param  $residentialSettings
     * @param $planDetail
     * @param $destinations
     * @param       $app
     * @param false $shop
     * @param false $app_id
     *
     * @return bool|int
     */
    public static function checkAddressStatusFromSmarty($residentialSettings, $destination, $shop = null)
    {
        $arrangedAddress = '';
        $isAddressResidential = false;
        $destination = (object)$destination;
        $smartStreetObj = new CheckAddress();

        if ((isset($residentialSettings['always_quote_residential_delivery']) && $residentialSettings['always_quote_residential_delivery'] == 1) || (isset($residentialSettings['residential_delivery_auto_detect']) && $residentialSettings['residential_delivery_auto_detect'] == 1)) {
            $arrangedAddress = $smartStreetObj->setAddress($destination->address1, $destination->city, $destination->province, $destination->postal_code, $destination->address2 ?? "");
            //Return '' if found any error
            if ($arrangedAddress != '') {
                $smartyAddressCacheType = SmartyAddressCache::getArrangedAddressType($arrangedAddress);

                if (blank($smartyAddressCacheType)) {
                    [$type, $zipTypePOBox] = $smartStreetObj->validateAddress($arrangedAddress); // Returns 'r' if address is residential.
                    // Saving cached address type in DB
                    SmartyAddressCache::saveArrangedAddressType($arrangedAddress, $type);
                } else {
                    $type = $smartyAddressCacheType;
                }

                $isAddressResidential = ($type == 'r') ? true : false;
            }

            //This checks whether address detect from smarty address is unconfirmed
            if ((isset($type) && $type == 'n')) {
                //This checks if user has selected commercial as an option else it defaults to residential as mentioned in Ticket 53774555.
                // 2 is for commercial address
                if (($residentialSettings['unconfirmed_address_type'] != null && $residentialSettings['unconfirmed_address_type'] == 2)) {
                    // error_log('(Ticket 53774555) RAD unconfirmed_default_commercial check for AppID='.$this->appId.' RAD_response = '.$_SESSION['radType'].'Address is unconfirmed and marked as commercial ', 101);
                    //error_log('Address is unconfirmed and marked as commercial ');
                    $isAddressResidential = false;
                } else {
                    $isAddressResidential = true;
                }
            }

        }
        return $isAddressResidential;
    }
}
