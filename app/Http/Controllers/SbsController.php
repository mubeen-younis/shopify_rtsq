<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\CustomClasses\CurlRequest;
use App\CustomClasses\ShopifyFunctions;
use App\Models\Addons;
use App\Models\Billing;
use App\Models\BoxesType;
use App\Models\BoxSizes;
use App\Models\PackagingCache;
use App\Models\ProductSettings;
use App\Models\StoreAddons;
use App\Models\UpdateBoxVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Log;

/**
 * @author Saif  <saif@eniture-dev.com>
 */
class SbsController extends Controller
{
    //
    public $storeId;

    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getBoxesAndSbsDetails(Request $request)
    {
        $this->storeId = $request->store_id;
        $shop = $request->store_url ?? $request->shop;
        $getPallets = $request->pallet ?? false;
        $sbsDetails = $this->getSbsDetails($getPallets);
        $boxes = $this->getBoxesDetail($getPallets);
        $productBoxes = $this->getProductBoxesDetail($shop, $getPallets);
        $boxTypes = $this->getBoxTypes();
        return responseContent(arrayOfResponse(false, '', [
            'sbs_details' => $sbsDetails,
            'boxes' => $boxes,
            'productBoxes' => $productBoxes,
            'boxes_type' => $boxTypes
        ]));
    }


    /**
     * Return Sbs Details
     * @return array
     */
    public function getSbsDetails($getPallets = false)
    {
        if ($getPallets) {
            $sbsDetails = $this->getDetailsForPallet();
        } else {
            $sbsDetails = $this->getDetailsForSbs();
        }
        $billingDetails = $this->getBillingDetails();
        $sbsDetails = array_merge($sbsDetails, $billingDetails);
        return $sbsDetails;
    }


    /**
     * Get Details for Sbs
     * @return array
     */
    public function getDetailsForSbs()
    {
        $defaultMode = Constant::DEF_PKGING_MODE;
        $defaultModeSBSDisabled = Constant::DEF_PKGING_MODE_SBS_DISABLED;
        $sbsDetails = optional(Addons::join('store_addons', 'store_addons.addon_id', 'addons.id')
            ->where(['addons.code' => 'mbp', 'store_addons.store_id' => $this->storeId])
            ->select(
                'addons.usage_charge',
                'addons.usage_charge_desc',
                'addons.code',
                'store_addons.uuid',
                'store_addons.status',
                'store_addons.notification_email_address'
                ,
                'store_addons.additional_settings'
            )
            ->first())->toArray();

        if (!blank($sbsDetails)) {
            $additionalSettings = jsonDecode($sbsDetails['additional_settings'], true);
            $sbsDetails['opt_mode'] = !empty($additionalSettings['opt_mode']) ? $additionalSettings['opt_mode'] : $defaultMode; // Default mode for sbs packaging
            $sbsDetails['sbs_disabled_mode'] = !empty($additionalSettings['sbs_disabled_mode']) ? $additionalSettings['sbs_disabled_mode'] : $defaultModeSBSDisabled; // Default mode for sbs packaging

        }

        if (blank($sbsDetails)) {
            $sbsDetails = Addons::where(['addons.code' => 'mbp'])
                ->select('usage_charge', 'usage_charge_desc', 'code')
                ->first()->toArray();
            $sbsDetails['status'] = 0;
            $sbsDetails['notification_email_address'] = null;
            $sbsDetails['opt_mode'] = $defaultMode; // Default mode for sbs packaging
            $sbsDetails['sbs_disabled_mode'] = $defaultModeSBSDisabled; // Default mode for sbs packaging disabled
            $sbsDetails['uuid'] = null;
        }
        return $sbsDetails;
    }

    /**
     * Get Details for Pallet Packaging
     * @return mixed
     */
    public function getDetailsForPallet()
    {
        $palletDetails = optional(Addons::join('store_addons', 'store_addons.addon_id', 'addons.id')
            ->where(['addons.code' => 'pallet', 'store_addons.store_id' => $this->storeId])
            ->select('addons.usage_charge', 'addons.usage_charge_desc', 'addons.code', 'store_addons.uuid', 'store_addons.status', 'store_addons.notification_email_address')
            ->first())->toArray();
        if (blank($palletDetails)) {
            $palletDetails = Addons::where(['addons.code' => 'pallet'])
                ->select('usage_charge', 'usage_charge_desc', 'code')
                ->first()->toArray();
            $palletDetails['status'] = 0;
            $palletDetails['notification_email_address'] = null;
            $palletDetails['uuid'] = null;
        }
        return $palletDetails;
    }


    /**
     * @return mixed
     */
    public function getBillingDetails()
    {
        $percentageOfUsage = 0;
        $billingDetails = Billing::join('plans', 'plans.id', 'billings.plan_id')
            ->select('billings.capped_amount', 'billings.capped_amount_balance_used', 'plans.notify_on_cap_amount_perc_usage')
            ->where('billings.store_id', $this->storeId)
            ->first()->toArray();
        if ($billingDetails['capped_amount_balance_used'] > 0 && $billingDetails['capped_amount'] != 0) {
            $percentageOfUsage = percentageOfTwoNums($billingDetails['capped_amount_balance_used'], $billingDetails['capped_amount']);
        }
        $billingDetails['percentage_of_usage'] = $percentageOfUsage;
        return $billingDetails;
    }


    /**
     * @return array
     */
    public function getBoxesDetail($getPallets = false)
    {
        if ($getPallets) {
            return BoxSizes::getStorePallets($this->storeId);
        } else {
            return BoxSizes::getStoreBoxSizes($this->storeId);
        }
    }


    /**
     * @return array
     */
    public function getProductBoxesDetail($shop, $getPallets = false)
    {

        $multiBoxProductsArr = [];
        $multiBoxProducts = ProductSettings::getMultiBoxProducts($this->storeId, $getPallets);

        if (blank($multiBoxProducts)) {
            return [];
        }


        $multiBoxProductIds = Arr::pluck($multiBoxProducts, 'source_product_id');
        $multiBoxProductIds = implode(',', $multiBoxProductIds);
        $queryString = 'limit=250&fields=id,title,variants&ids=' . $multiBoxProductIds;
        $details = (new ShopifyFunctions())->getStoreProducts($shop, $queryString);
        $shopifyResponse = (new CurlRequest())->enSingleCurlRequest(
            $details['endpoint'],
            $details['request'],
            $details['headers'],
            $details['method'],
            false
        );
        $shopifyResponse = jsonDecode($shopifyResponse['response'], true);

        $shopifyProductsResponse = collect($shopifyResponse['products'] ?? []);

        foreach ($multiBoxProducts as $index => $prodSettings) {
            $sourceProductId = $prodSettings['source_product_id'];
            $variantIdDb = $prodSettings['variant_id'];
            $product = $shopifyProductsResponse->where('id', $sourceProductId)->first();

            if (blank($product)) {
                continue;
            }

            $variantDetail = collect($product['variants'])->where('id', $variantIdDb)->first();

            if (!blank($variantDetail)) {
                $name = blank($variantDetail['title']) || $variantDetail['title'] == "Default Title" ? $product['title'] : $variantDetail['title'];
                if (count($product['variants']) > 1) {
                    $name = $product['title'] . " - " . $variantDetail['title'];
                }
            }


            $multiBoxProductsArr[$index]['name'] = $name ?? "";
            $multiBoxProductsArr[$index]['sku'] = $variantDetail['sku'] ?? $prodSettings['sku'] ?? null;
            $multiBoxProductsArr[$index]['product_id'] = $prodSettings['id'];
            $multiBoxProductsArr[$index]['boxes'] = BoxSizes::getBoxesFromProductSettingsId($prodSettings['id'], $getPallets);
        }

        /*Adds improvement in box size if the product index don't start from zero*/

        return !blank($multiBoxProductsArr) ? array_values($multiBoxProductsArr) : [];

    }


    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function addOrUpdateBox(Request $request)
    {
        $response = BoxSizes::addOrUpdateBox($request->all());
        return responseContent($response);
    }


    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function addOrUpdateSbsSettings(Request $request)
    {
        $requestedCappedAmount = $request->capped_amount ?? 0;
        $addonResponse = StoreAddons::addOrUpdateSbsAddon($request->all());
        //Removing all cached response of store from DB
        PackagingCache::deleteAllPackingCacheOfStore($request->store_id);
        $billingDetails = Billing::getStoreBillingDetails($request->store_id);

        /*
         * Added For Stores from which we haven't got permission for capped amounts
         * */
        ///////////////////////////////////
        if ($billingDetails->capped_amount == 0) {
            $details = $this->checkForCappedAmountPermission($billingDetails, $requestedCappedAmount, $request->all());
            if ((isset($details['error']) && $details['error'] == false) && isset($details['data']['update_capped_amount_url'])) {
                return responseContent(arrayOfResponse(false, '', ['update_capped_amount_url' => $details['data']['update_capped_amount_url']]));
            }
        }
        ////////////////////////


        if ($billingDetails->capped_amount >= $requestedCappedAmount || $requestedCappedAmount == 0) {
            return responseContent($addonResponse);
        }
        $details = (new ShopifyFunctions())->getUpdateCappedAmountDetails($request->store_url, numberFormat($requestedCappedAmount), $billingDetails->shopify_charge_id);
        $curlResp = (new CurlRequest())->enSingleCurlRequest(
            $details['endpoint'],
            $details['request'],
            $details['headers'],
            $details['method'],
            false
        );
        Log::info('Update Capped Amount Shopify Response ' . $curlResp['response']);
        $response = jsonDecode($curlResp['response'], true);
        $updateCapAmountUrl = $response['recurring_application_charge']['update_capped_amount_url'] ?? '';
        if (!blank($updateCapAmountUrl)) {
            return responseContent(arrayOfResponse(false, '', ['update_capped_amount_url' => $updateCapAmountUrl]));
        }
        return responseContent(arrayOfResponse(true, "Not able to update capped amount this time"));

    }


    public function getBoxDetail(Request $request)
    {
        $boxDetail = BoxSizes::getBoxDetailByUuid($request->box_uuid);
        if (blank($boxDetail)) {
            return responseContent(arrayOfResponse(true, 'Box not found'));
        }
        return responseContent(arrayOfResponse(false, '', ['box_detail' => $boxDetail]));
    }


    public function deleteBox(Request $request)
    {
        $boxDetail = BoxSizes::deleteBoxByUuid($request->box_uuid);
        //Removing all cached response of store from DB
        PackagingCache::deleteAllPackingCacheOfStore($request['store_id'] ?? "");
        return responseContent($boxDetail);
    }


    public function getBoxTypes()
    {
        return BoxesType::boxTypes();
    }


    public function updateBoxStatus(Request $request)
    {
        $response = BoxSizes::updateBoxStatus($request->box_uuid, $request->available);
        //Removing all cached response of store from DB
        PackagingCache::deleteAllPackingCacheOfStore($request['store_id'] ?? "");
        return responseContent($response);
    }

    public function checkForCappedAmountPermission($billingDetails, $requestedCappedAmount, $requestParams)
    {
        $details = (new ShopifyFunctions())->getShopRecurringChargeDetail($requestParams['store_url'], $billingDetails->shopify_charge_id);
        $curlResp = (new CurlRequest())->enSingleCurlRequest(
            $details['endpoint'],
            $details['request'],
            $details['headers'],
            $details['method'],
            false
        );
        $response = jsonDecode($curlResp['response'], true);
        if (!empty($response) && !isset($response['recurring_application_charge']['capped_amount'])) {
            $planDetailUrl = $this->getUpdatePlanDetailUrl($billingDetails, $requestedCappedAmount, $requestParams);
            if ($planDetailUrl != false) {
                return arrayOfResponse(false, '', ['update_capped_amount_url' => $planDetailUrl]);
            }
            return arrayOfResponse(true, 'Something went wrong on getting charge details');
        }
        return arrayOfResponse(false, 'Already have capped amount in recurring charge');
    }


    public function getUpdatePlanDetailUrl($billingDetails, $requestedCappedAmount, $requestParams)
    {
        $request['store_id'] = $billingDetails->store_id;
        $request['plan_id'] = $billingDetails->plan_id;
        $objetoRequest = new Request();
        $objetoRequest->setMethod('POST');
        $objetoRequest->request->add([
            'store_id' => $billingDetails->store_id,
            'plan_id' => $billingDetails->plan_id,
            'shop' => $requestParams['store_url']
        ]);
        $plans = (new PlansController())->chargePlan($objetoRequest);
        ;
        $details = jsonDecode($plans->content(), true);
        if (isset($details['error']) && $details['error'] == false) {
            return $details['confirmation_url'];
        }
        return false;
    }
}
