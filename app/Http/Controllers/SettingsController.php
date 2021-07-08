<?php

namespace App\Http\Controllers;

use App\Models\InstalledProviderCarrier;
use App\Models\InstalledProviders;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    /**
     * @param Request $request
     * @param $provider
     * @return mixed
     */
    public function saveConnectionSettings(Request $request, $provider)
    {
        $providerClass = $this->getProviderClass($provider);
        if (class_exists($providerClass)) {
            return $providerClass::saveConnectionSettings($request->all());
        } else {
            return responseContent(['error' => true, 'message' => 'Class Not Found']);
        }
    }

    /**
     * @param Request $request
     * @param $provider
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function saveQuoteSettings(Request $request, $provider)
    {
        $providerClass = self::getProviderClass($provider);
        if (class_exists($providerClass)) {
            return $providerClass::saveQuoteSettings($request->all());
        } else {
            return responseContent(['error' => true, 'message' => 'Class Not Found']);
        }
    }

    public function getQuoteSettings(Request $request, $provider)
    {
        $providerClass = self::getProviderClass($provider);
        if (class_exists($providerClass)) {
            return $providerClass::getQuoteSettings($request->all());
        } else {
            return responseContent(['error' => true, 'message' => 'Class Not Found']);
        }
    }


    public static function saveEnabledCarriers(Request $request, $provider)
    {
        $installedProviderUuid = $request->installed_provider_id;
        $installedProviderId = InstalledProviders::getInsprovIdByUuId($installedProviderUuid);
        $enabledCarriers = $request->enabled_carriers;
        $response = InstalledProviderCarrier::addOrUpdateData($enabledCarriers, $installedProviderId);
        return responseContent($response);
    }

    /**
     * @param $provider
     * @return string
     */
    public static function getProviderClass($provider)
    {
        // Calling Provider CLass to save,update, or test connection settings
        return 'App\\CustomClasses\\' . $provider . '\\' . $provider;
    }



    /*   public function saveConnectionSettings(Request $request, $provider)
      {
          // Making Function to Execute According to Provider
          $varFunction = 'save' . $provider . 'ConSett';
          return $this->$varFunction($request->all());
      }*/

    /*    public function saveFedexConSett($request)
        {
            if (!blank($request->testType)) {
                $response = Fedex::testConnectionSettings($request);
            } else {
                $response = Fedex::saveConnectionSettings($request);
            }
            return responseContent($response);
        }

        public function saveTmsConSett($request)
        {
            if (!blank($request->testType)) {
                $response = TmsLogistics::testConnectionSettings($request);
            } else {
                $response = TmsLogistics::saveConnectionSettings($request);
            }
            return responseContent($response);
        }*/
}
