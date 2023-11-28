<?php


namespace App\CustomClasses\Smarty;


use App\Constants\Constant;
use App\Constants\Endpoints;
use Illuminate\Support\Facades\Log;

class CheckAddress
{

    public function setAddress($streetAddress, $city, $state, $zip)
    {
        $error = '';
        if (($streetAddress != '') && ($zip != '')) {
            /*     if (preg_match("/^[A-z0-9 ]+$/", $streetAddress) != 1) {
                     //$error[] = 'Invalid Street Addres';

                     $error = '0';
                 }*/
            if (preg_match("/^[0-9]{5,5}([- ]?[0-9]{4,4})?$/", $zip) != 1) {
                //$error = 'Invalid Zip Code';
                $error = '0';
            }
            // Check USA States
            if (preg_match("/^(A[LKSZRAP]|C[AOT]|D[EC]|F[LM]|G[AU]|HI|I[ADL N]|K[SY]|LA|M[ADEHINOPST]|N[CDEHJMVY]|O[HKR]|P[ARW]|RI|S[CD] |T[NX]|UT|V[AIT]|W[AIVY])$/", $state) != 1) {
                //echo "Invalid State";
                $state = '';
            }
            if (preg_match("/^[a-z- ]+$/i", $city) != 1) {
                //echo "Invalid City Name";
                $city = '';
            }
        } else {
            //$error[] = 'Please must Provide Street Address and Zip Code';
            $error = '0';
        }
        if ($error != '0') {
            $address = $streetAddress . ' ' . $city . ' ' . $state . ' ' . $zip;

            return $address;
        } else {
            return $error;
        }
    }
    //Provide Street Address with zip code //Pattern: '123 Main St 52001'
    //Function return value behalf of address type if Commercial return 'c', or Residential return 'r' or not valid return 'n'
    public function validateAddress($address)
    {
        try {
            /*
            @Address: //Provide Street Address with zip code //Pattern: '123 Main St 52001'

            Each address submitted must have non-blank values for one of the following field combinations to be eligible for a positive address match:
                    street + city + state
                    street + zipcode
                    street (entire address in the street field - what we call a "freeform" input)
            */
            $addressArray = array(
                'street' => $address,
                'auth-id' => Constant::SMARTY_AUTH_ID,//Smarty Streets Auth ID
                'auth-token' => Constant::SMARTY_AUTH_TOKEN                 //Smarty Streets Auth Token
            );


            $request = http_build_query($addressArray);

            //Proper URL construction is required for all API requests. Here is an example URL:
            //https://api.smartystreets.com/street-address?auth-id=123&auth-token=abc

            $req = Endpoints::smartyEndpoint() . "?" . $request;

            $response = file_get_contents($req);

            Log::info('Smarty API response ' . jsonEncode($response));
            $data = jsonDecode($response, true);


            /*
             * Ticket# 1568887096
             * Date: 26-04-2023
             * issue occurred due to change in response from Smarty Street API
             * When the feature was developed there was no response from smarty API on unconfirmed street address
             * */

            $res = 'n';
            $zipTypePOBox = false;
            if (!empty($data)) {
                if (isset($data[0]['metadata']['rdi']) && $data[0]['metadata']['rdi'] == 'Commercial') {
                    //Address is Commercial
                    $res = 'c';
                } elseif (isset($data[0]['metadata']['rdi']) && $data[0]['metadata']['rdi'] == 'Residential') {
                    //Address is Residential
                    $res = 'r';
                }

                if (isset($data[0]['metadata']['zip_type']) && $data[0]['metadata']['zip_type'] == 'POBox') {
                    $zipTypePOBox = true;
                }

            }

            return [$res, $zipTypePOBox];

        } catch (\Exception $exception) {
            Log::info('Exception on parsing smarty street address ' . jsonEncode(['line' => $exception->getLine(), 'message' => $exception->getMessage(),
                    'request' => $req]));
            return ['n', false];
        }


    }

}
