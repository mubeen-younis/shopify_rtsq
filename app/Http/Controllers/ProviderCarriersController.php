<?php

namespace App\Http\Controllers;

use App\Models\InstalledProviderCarrier;
use App\Models\MultiCarrierProvider;
use Illuminate\Http\Request;

class ProviderCarriersController extends Controller
{
    public function getProvCarrierAndInstalledCarrier(Request $request)
    {
        $installedProviderUuid = $request->installed_provider_id;
        $carriers = MultiCarrierProvider::getCarriersFromInstalledProvider($installedProviderUuid);
        $installedCarriers = InstalledProviderCarrier::getInstCarriersFromInstProvider($installedProviderUuid);
        return responseContent(arrayOfResponse(false, '', ['carriers' => $carriers, 'installed_carriers' => jsonDecode($installedCarriers)]));
    }
}
