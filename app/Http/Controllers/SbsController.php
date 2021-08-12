<?php

namespace App\Http\Controllers;

use App\Models\Addons;
use App\Models\Billing;
use App\Models\BoxSizes;
use App\Models\ProductSettings;
use Illuminate\Http\Request;

class SbsController extends Controller
{
    //
    public $storeId;

    public function getBoxesAndSbsDetails(Request $request)
    {
        $this->storeId = $request->store_id;
        $sbsDetails = $this->getSbsDetails();
        $boxes = $this->getBoxesDetail();
        $productBoxes = $this->getProductBoxesDetail();
        return responseContent(arrayOfResponse(false, '', ['sbs_details' => $sbsDetails, 'boxes' => $boxes, 'productBoxes' => $productBoxes]));
    }


    public function getSbsDetails()
    {
        $sbsDetails = optional(Addons::join('store_addons', 'store_addons.addon_id', 'addons.id')
            ->where(['addons.code' => 'mbp', 'store_addons.store_id' => $this->storeId])
            ->select('addons.usage_charge', 'addons.usage_charge_desc', 'addons.code', 'store_addons.uuid', 'store_addons.status', 'store_addons.notification_email_address')
            ->first())->toArray();
        if (blank($sbsDetails)) {
            $sbsDetails = Addons::where(['addons.code' => 'mbp'])
                ->select('usage_charge', 'usage_charge_desc', 'code')
                ->first()->toArray();
            $sbsDetails['status'] = 0;
            $sbsDetails['notification_email_address'] = null;
            $sbsDetails['uuid'] = null;
        }
        $billingDetails = $this->getBillingDetails();
        $sbsDetails = array_merge($sbsDetails, $billingDetails);
        return $sbsDetails;
    }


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


    public function getBoxesDetail()
    {
        return BoxSizes::getStoreBoxSizes($this->storeId);
    }

    public function getProductBoxesDetail()
    {
        $multiBoxProductsArr = [];
        $multiBoxProducts = ProductSettings::getMultiBoxProducts($this->storeId);
        if (blank($multiBoxProducts)) {
            return [];
        }
        foreach ($multiBoxProducts as $index => $prodSettings) {
            $index++;
            $name = blank($prodSettings['name']) ? 'spq' . $index : $prodSettings['name'];
            $multiBoxProductsArr[$name] = BoxSizes::getBoxesFromProductSettingsId($prodSettings['id']);
        }
        return $multiBoxProductsArr;
    }
}
