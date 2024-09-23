<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Http\Controllers\HubspotController;
use App\Http\Traits\PlansTrait;
use App\Models\Billing;
use App\Models\Plan;
use App\Models\Provider;
use App\Models\Store;
use App\Models\StoreAddons;
use App\Models\StoreTrialDays;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class PlansController extends Controller
{
    use PlansTrait;

    public $curlRequest;
    public $shopifyFuncs;
    public $hubspotController;

    /**
     * PlansController constructor.
     */
    public function __construct()
    {
        $this->curlRequest = new CurlRequest();
        $this->shopifyFuncs = new ShopifyFunctions();
        $this->hubspotController = new HubspotController();
    }

    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function getPlans(Request $request)
    {
        $activePlan = Plan::getPlanWithActiveStatus($request->store_url);
        $allPlans = Plan::where('status', 1)->get()->toArray();
        return response()->json(['activePlan' => $activePlan, 'allPlans' => $allPlans]);
    }

    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function chargePlan(Request $request)
    {
        $planId = $request->plan_id;
        $storeId = $request->store_id;
        $shop = $request->shop;
        if (!$this->isPlanAllowedToDegrade($storeId, $planId)) {
            return responseContent(arrayOfResponse(true, "You are not allowed to downgrade your plan, First deactivate your providers which you don't want"));
        }
        if (blank($planId) || blank($shop)) {
            return responseContent(arrayOfResponse(true, 'No Charge Id or Shop'));
        }
        $planDetails = Plan::where('id', $planId)->first();
        if (blank($planId)) {
            return responseContent(arrayOfResponse(true, 'No Plan Found'));
        }
        $getStoreTrialDaysLeft = StoreTrialDays::getTrialDaysLeft($planDetails->trial_days ?? 14, $storeId);
        $request = $this->shopifyFuncs->recurringChargeDetails($planDetails, $shop, $getStoreTrialDaysLeft);
        $shopifyResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        Log::info('Shopify CHarge Response ' . $shopifyResp['response']);
        $decodedResp = jsonDecode($shopifyResp['response'], true);
        if (isset($decodedResp['recurring_application_charge']['id'])) {
            $storeId = Store::getStoreIdFromShop($shop);
            if (!Billing::checkIfActivePlanExist($storeId)) {
                $billingId = $this->addOrUpdateBilling($decodedResp['recurring_application_charge'], $storeId, $planId);
            }
            return responseContent(['error' => false, 'message' => '',
                'confirmation_url' => $decodedResp['recurring_application_charge']['confirmation_url']]);
        } else {
            return responseContent(['error' => true, 'message' => 'Something went wrong on creating a charge']);
        }

    }

    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function updateBillingStatus(Request $request)
    {
        $chargeId = $request->charge_id;
        $shop = $request->shop;
        $level = $request->level;
        if (blank($chargeId) || blank($shop) || blank($level)) {
            return responseContent(['error' => true, 'message' => 'No Charge Id ,Shop or Level']);
        }
        $planId = Plan::getPlanIdFromLevel($level);
        if (blank($planId)) {
            return responseContent(['error' => true, 'message' => 'No Plan Found']);
        }
        $request = $this->shopifyFuncs->chargeStatusDetails($chargeId, $shop);
        $shopifyResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        $decodedResp = jsonDecode($shopifyResp['response'], true);
        if (isset($decodedResp['recurring_application_charge']['id'])) {
            $storeId = Store::getStoreIdFromShop($shop);
            $billingId = $this->addOrUpdateBilling($decodedResp['recurring_application_charge'], $storeId, $planId);

            try {
                $this->hubspotController->updateProduct($shop);
            } catch (\Exception|\Throwable $exception) {
                Log::info('Exception on updating hubspot ' . jsonEncode(getExceptionLogArr($exception)));
            }

            /*Checking IF Exists Store IN Trial Table

            *If Not Exists then Adding Store Entry To Trial Tables
             */
            StoreTrialDays::addStoreToTrialDays($storeId);

            /*Updating Notifed Flag Of Capped AMount Usage*/
            StoreAddons::updateCappedAmountNotification($storeId, false);

            /*
             * This url variable is added because app was going nowhere after reaching on approve charge page*/
            $url = 'https://' . $shop . '/admin/apps/' . config('app.SHOPIFY_CLIENT_ID');

            return responseContent(['error' => false, 'message' => 'Billing Successfully Updated', 'url' => $url]);
        } else {
            return responseContent(['error' => true, 'message' => 'Something went wrong on updating charge details']);
        }

    }

    public function approveChargeFromWeb(Request $request)
    {
        $chargeId = $request->charge_id;
        $shop = $request->shop;
        $level = $request->level;

        Log::info('Approve charge request from shopify ' . jsonEncode($request->all()));

        if (blank($chargeId) || blank($shop) || blank($level)) {
            return responseContent(['error' => true, 'message' => 'No Charge Id ,Shop or Level']);
        }

        $planId = Plan::getPlanIdFromLevel($level);

        if (blank($planId)) {
            return responseContent(['error' => true, 'message' => 'No Plan Found']);
        }

        $request = $this->shopifyFuncs->chargeStatusDetails($chargeId, $shop);
        $shopifyResp = $this->curlRequest->enSingleCurlRequest($request['endpoint'],
            $request['request'], $request['headers'], $request['method'], false);
        $decodedResp = jsonDecode($shopifyResp['response'], true);

        if (isset($decodedResp['recurring_application_charge']['id'])) {

            $storeId = Store::getStoreIdFromShop($shop);
            $this->addOrUpdateBilling($decodedResp['recurring_application_charge'], $storeId, $planId);

            try {
                $this->hubspotController->updateProduct($shop);
            } catch (\Exception|\Throwable $exception) {
                Log::info('Exception on updating hubspot ' . jsonEncode(getExceptionLogArr($exception)));
            }

            /*
             * Checking IF Exists Store IN Trial Table
            *If Not Exists then Adding Store Entry To Trial Tables
            */
            StoreTrialDays::addStoreToTrialDays($storeId);

            /*Updating Notified Flag Of Capped AMount Usage*/
            StoreAddons::updateCappedAmountNotification($storeId, false);

            // This url variable is added because app was going nowhere after reaching on approve charge page
            $url = 'https://' . $shop . '/admin/apps/' . config('app.SHOPIFY_CLIENT_ID');

            return redirect($url);
        } else {
            return responseContent(['error' => true, 'message' => 'Something went wrong on updating charge details']);
        }
    }

    /**
     * @param $details
     * @param $shop
     * @param $planId
     * @return id
     */
    public function addOrUpdateBilling($details, $storeId, $planId)
    {
        return Billing::addorUpdateBilling($details, $storeId, $planId);
    }


    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function isAllowedToAddProvider(Request $request)
    {
        $slugRoute = $request->slug ?? null;
        $providerID = Provider::getProvIDBySlug($slugRoute);
        $planLimited = $this->isPlanLimitReached($request->store_id, $providerID);
        if ($planLimited) {
            return responseContent(arrayOfResponse(true, Constant::PLAN_LIMIT_MSG));

        }
        return responseContent(arrayOfResponse(false, ''));
    }
}
