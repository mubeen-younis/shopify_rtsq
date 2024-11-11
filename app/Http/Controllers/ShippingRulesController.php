<?php

namespace App\Http\Controllers;

use App\Constants\Constant;
use App\Models\InstalledProviders;
use App\Models\PackagingCache;
use App\Models\ShippingRule;
use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class ShippingRulesController extends Controller
{
    public $storeId;

    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function getShippingRules(Request $request)
    {
        $this->storeId = $request->store_id;
        $shippingRules = ShippingRule::getStoreShippingRules($this->storeId);
        return responseContent(arrayOfResponse(false, '', [
            'shippingRules' => $shippingRules]));
    }


    /**
     * @param Request $request
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Illuminate\Http\Response
     */
    public function addOrUpdateShippingRule(Request $request)
    {
        if (!empty($request->rule_type) &&
            $request->rule_type == Constant::CHEAPEST_RULE_TYPE &&
            InstalledProviders::getStoreInsProvCount($request->store_id) < Constant::MIN_REQUIRE_FOR_CHEAPEST
        ) {
            return responseContent(arrayOfResponse(true, ' You must have at least two carriers enable to add the cheapest rates rule.'));
        }
        $response = ShippingRule::addOrUpdateShippingRule($request->all());
        return responseContent($response);
    }


    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */


    public function getShippingRuleDetail(Request $request)
    {
        $shippingRuleDetail = ShippingRule::getShipRuleDetailByUuid($request->shippingRule_uuid);

        if (blank($shippingRuleDetail)) {
            return responseContent(arrayOfResponse(true, 'Shipping rule not found'));
        }

        $filteredSettings = jsonDecode($shippingRuleDetail['filter_settings'], true);


        $installedProviders = $shippingRuleDetail['installed_providers'] ?? [];

        $shippingRuleDetail = array_merge($shippingRuleDetail, $filteredSettings, ['installed_providers' => $installedProviders]);


        // Clean up the array before returning
        unset($shippingRuleDetail['filter_settings']);
        unset($shippingRuleDetail['store_id']);

        return responseContent(arrayOfResponse(false, '', ['shipping_rule_detail' => $shippingRuleDetail]));
    }


    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function deleteShippingRule(Request $request)
    {
        $boxDetail = ShippingRule::deleteShippingRuleByUuid($request->shippingRule_uuid);
        //Removing all cached response of store from DB
        PackagingCache::deleteAllPackingCacheOfStore($request['store_id'] ?? "");
        return responseContent($boxDetail);
    }


    /**
     * @param Request $request
     * @return ResponseFactory|Response
     */
    public function updateBoxStatus(Request $request)
    {
        $response = ShippingRule::updateShippingRuleStatus($request->shippingRule_uuid, $request->available);
        //Removing all cached response of store from DB
        PackagingCache::deleteAllPackingCacheOfStore($request['store_id'] ?? "");
        return responseContent($response);
    }


    /**
     * Updates the default customers of shipping rule to match with and operator
     * @param Request $request
     * @return string
     */
    public function updateShippingRuleSettings(Request $request): string
    {
        if (!isset($request->execute_script)) {
            return "invalid request";
        }

        $allShippingRules = ShippingRule::all();
        foreach ($allShippingRules as $shippingRule) {

            $filterSettings = jsonDecode($shippingRule->filter_settings, true);
            if (empty($filterSettings) || isset($filterSettings['match_with_logical_operator'])) {
                continue;
            }

            $filterSettings['match_with_logical_operator'] = 2;
            ShippingRule::where('id', $shippingRule->id)->update(['filter_settings' => jsonEncode($filterSettings)]);

        }

        return "All executed";
    }


}
