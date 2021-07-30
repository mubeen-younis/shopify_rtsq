<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\Constants\Endpoints;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\HubspotCustomers;
use Illuminate\Support\Facades\Log;

class HubspotController extends Controller
{
    public $curlRequest;
    public $shopifyFuncs;
    /**
     * @var array[]
     * The postdata created to send to WS for hubspot
     */
    public $postData;

    /**
     * HubspotController constructor.
     */
    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
        $this->shopifyFuncs = new ShopifyFunctions();
    }

    /**
     * @return array
     */
    public static function getLeadStatus($status): array
    {
        $typeData['leadStatus'] = $status;
        $typeData['lifecycle'] = 'customer';
        return $typeData;
    }

    /**
     * @param string $type
     *
     * @return false|int|string|void
     */
    public function updateProduct($shop)
    {
        $customerData = HubspotCustomers::getData($shop);
        Log::info('Plan change hubspot request');
        Log::info('$customerData from DB' . jsonEncode($customerData));
         $appChargesHistory = $this->getAppChargesHistory($shop);
        list($purchasedApp, $trialPkgApp) = $this->getTrialOrPurchasedApp($appChargesHistory);
        $shopData = $this->getShopData($shop);
        $typeData = self::getLeadStatus('Active');
        $hubspotResp = $this->updateHubspotWs($customerData, $typeData, $trialPkgApp, $purchasedApp,'',$shopData);
        $this->updateHubDataDb($hubspotResp, $customerData, $shop, $shopData);
    }
    /**
     * update data on hubspot
     *
     * @param array $customerData
     * @param array $postData
     * </p>
     *
     * @return array updated data from hubspot
     */
    public function updateHubspotWs(array $customerData, $typeData, $trialPkgApp, $purchasedApp, $deletedApp='', $shopData = array())
    {
        $this->postData = $this->formatPostData($shopData, $typeData, $trialPkgApp, $purchasedApp, $deletedApp, $customerData);
        return $this->getWsResponse($this->postData);
    }

    public function deleteProduct($shop,$shopData){
        Log::info('Hubspot Customer App Deletion Request');
        Log::info('$shopData from shopify'.jsonEncode($shopData));
        $deletedApp = Constant::HUBSPOT_PROPERTY_APP_NAME;
        $typeData = self::getLeadStatus('Lost');
        $customerData = HubspotCustomers::getData($shop);
        Log::info('$customerData from DB' . jsonEncode($customerData));
        $hubspotResp = $this->updateHubspotWs($customerData, $typeData, '', '',$deletedApp,$shopData);
        $this->updateHubDataDb($hubspotResp, $customerData, $shop, $shopData);
    }
    /**
     * It will match the user's registered email with its registered domain and
     * return 'Yes' or 'No' based on the results
     *
     * @param $email
     * @param $domain
     *
     * @return string
     */
    public function isDomainMatch($email, $domain)
    {

        $res = parse_url($domain);
        if (isset($res['host'])) {
            $url = $res['host'];
        } else {
            $url = $res['path'];
        }
        //divide the host name inton an array
        $host_names = explode(".", $url);
        //it will take subdomain too
        $bottom_host_name = $host_names[count($host_names) - 2] . "." . $host_names[count($host_names) - 1];
        //filter the email from garbage characters
        $email = filter_var($email, FILTER_SANITIZE_EMAIL);
        //validate the email address
        if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $email = substr($email, strpos($email, '@') + 1);
        }
        $match = 1;
        //now compare finally the email if returned zero than that's a match
        $match = strcmp($email, $bottom_host_name);
        if ($match == 0) {
            //echo 'Im returning yes';
            return 'Yes';
        } else {
            //echo 'Im returning no';
            return 'No';
        }
    }

    /**
     * @param $shop
     * @return array
     */
    public function getAppChargesHistory($shop): array
    {
        $request = $this->shopifyFuncs->getAllRecurringChargeDetails($shop);
        $shopifyResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        return jsonDecode($shopifyResp['response'], true);
    }

    /**
     * @param $shop
     * @return array|mixed
     */
    public function getShopData($shop)
    {
        $request = $this->shopifyFuncs->getShopDetails($shop);
        $shopifyResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        $shopData = jsonDecode($shopifyResp['response'], true);
        $shopData = $shopData['shop'] ?? [];
        Log::info('$shopData from Shopify' . jsonEncode($shopData));
        return $shopData;
    }

    /**
     * @param $hubspotResp
     * @param array $customerData
     * @param $shop
     * @param $shopData
     */
    public function updateHubDataDb($hubspotResp, array $customerData, $shop, $shopData): void
    {
        if ((isset($hubspotResp['SUCCESS']) && $hubspotResp['SUCCESS'] == 'success') && (!isset($customerData['hubspot_id']) || (isset($customerData['hubspot_id']) && $customerData['hubspot_id'] == 0))) {
            $customerData['hubspot_id'] = $hubspotResp['CONTACTID'];
        }
        $customerData['hubspot_id']=$customerData['hubspot_id']??0;
        HubspotCustomers::addOrUpdateCustomer($shop, $shopData, $customerData['hubspot_id'],$hubspotResp,$this->postData);
    }

    /**
     * @param array $appChargesHistory
     * @return string[]
     */
    public function getTrialOrPurchasedApp(array $appChargesHistory): array
    {
        $hubspotPropertyAppName = Constant::HUBSPOT_PROPERTY_APP_NAME;
        $trialPkgApp = '';
        $purchasedApp = '';
        $currentDate = date('Y-m-d');
        if (isset($appChargesHistory['recurring_application_charges'])) {
            $shiftedChargesArray = array_shift($appChargesHistory['recurring_application_charges']);
            Log::info('$shiftedChargesArray' . jsonEncode($shiftedChargesArray));
            if ($shiftedChargesArray['status'] == 'active' && $shiftedChargesArray['billing_on'] <= $currentDate) {
                $purchasedApp = $hubspotPropertyAppName;
            } elseif ($shiftedChargesArray['status'] == 'active' && $shiftedChargesArray['billing_on'] > $currentDate) {
                $trialPkgApp = $hubspotPropertyAppName;
            } elseif ($shiftedChargesArray['status'] == 'pending' && $shiftedChargesArray['trial_days'] <= 0) {
                $purchasedApp = $hubspotPropertyAppName;
            } elseif ($shiftedChargesArray['status'] == 'pending' && $shiftedChargesArray['trial_days'] > 0) {
                $trialPkgApp = $hubspotPropertyAppName;
            }
            Log::info('$purchasedApp' . jsonEncode($purchasedApp));
            Log::info('$trialPkgApp' . jsonEncode($trialPkgApp));
        }
        return array($purchasedApp, $trialPkgApp);
    }

    /**
     * @param array $postData
     * @return array|bool|float|int|mixed|object|string|null
     */
    public function getWsResponse(array $postData)
    {
        Log::info('$postData' . jsonEncode($postData));
        $postString = http_build_query($postData);
        Log::info('Endpoint Hubspot' . jsonEncode(Endpoints::hubspotUrl()));
        $shopifyResp = $this->curlRequest->enSingleCurlRequest(Endpoints::hubspotUrl(),
            $postString, array('Expect:'), 'POST', false);
        $wsHubspotResponse = jsonDecode($shopifyResp['response'], true);
        Log::info('$wsHubspotResponse' . jsonEncode($wsHubspotResponse));
        return $wsHubspotResponse;
    }

    /**
     * @param $shopData
     * @param $typeData
     * @param $trialPkgApp
     * @param $purchasedApp
     * @param $deletedApp
     * @param array $customerData
     * @return array|array[]
     */
    public function formatPostData($shopData, $typeData, $trialPkgApp, $purchasedApp, $deletedApp, array $customerData): array
    {
        $nameArr = explode(' ', $shopData['shop_owner']);
        $fName = ($nameArr[0] ?? '');
        $lName = '';
        if (isset($nameArr[1])) {
            unset($nameArr[0]);
            $lName = implode(' ', $nameArr);
        }
        // First check if email and domain name matches
        $match = $this->isDomainMatch($shopData['email'], $shopData['domain']);
        $postData = array(
            'contactProperties' => array(
                'company' => $shopData['name'],
                'website' => $shopData['myshopify_domain'],
                'email' => $shopData['email'],
                'firstname' => $fName,
                'lastname' => $lName,
                'city' => $shopData['city'],
                'state' => $shopData['province_code'] ?? $shopData['province'],
                'email_company_domains_match' => $match,
                'zip' => $shopData['zip'],
                'country' => $shopData['country_code'],
                'address' => $shopData['address1'],
                'phone' => $shopData['phone'],
                'shipment_per_week' => '',
                'hs_lead_status' => $typeData['leadStatus'],
                'lifecyclestage' => $typeData['lifecycle'],
                'product_trials' => $trialPkgApp,
                'products_purchased' => $purchasedApp,
                'products_lost' => $deletedApp
            ),
        );

        if (isset($customerData['hubspot_id']) && $customerData['hubspot_id'] > 0) {
            $postData['contactProperties']['contact_id'] = $customerData['hubspot_id'];;
        }
        return $postData;
    }


}
