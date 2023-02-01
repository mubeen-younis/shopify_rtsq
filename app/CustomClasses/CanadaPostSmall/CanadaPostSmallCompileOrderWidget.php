<?php

namespace App\CustomClasses\CanadaPostSmall;

use App\Http\Traits\OrderWidgetHelperTrait;

/**
 * @author
 */
class CanadaPostSmallCompileOrderWidget
{
    use OrderWidgetHelperTrait;

    /**
     * @param $shipments
     * @param array $extraParams
     * @return array
     */
    public static function formatOrderWidgetNotes($shipments, $extraParams = [])
    {
    }

}
