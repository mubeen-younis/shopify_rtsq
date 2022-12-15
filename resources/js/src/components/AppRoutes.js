import {useSelector} from 'react-redux';
import {Route, Switch} from 'react-router';
//import ImportCsv from '../components/Pages/Import-CSV';
//  import Plans from '../components/Pages/Plans';
// import Locations from '../components/Pages/Locations';
// import Carriers from '../components/Carriers';
//import Pallets from './Pallets/Pallets';
//import RAD from '../components/Pages/RAD';
//import RendorProvider from '../components/RendorProvider';


//import Providers from '../components/Pages/Providers';
//import BoxSizes from '../components/BoxSizing/BoxSizing';
//import SyncProducts from '../components/Pages/SyncProducts';


//import FDO from '../components/Pages/FDO';
//import Support from '../components/Pages/Support';
//import UserGuide from './Pages/UserGuide';

import PrivateRoute from '../utils/PrivateRoute';
import {Suspense, lazy} from "react";

const AppRoutes = () => {
    const {activePlan} = useSelector((state) => state.app);

    const PlansLazy = lazy(() => import('../components/Pages/Plans'))
    const ProvidersLazy = lazy(() => import('../components/Pages/Providers'))
    const LocationsLazy = lazy(() => import('../components/Pages/Locations'))
    const CarriersLazy = lazy(() => import('../components/Carriers'))
    const PalletsLazy = lazy(() => import('./Pallets/Pallets'))
    const RADLazy = lazy(() => import('../components/Pages/RAD'))
    const ImportCsvLazy = lazy(() => import('../components/Pages/Import-CSV'))
    const RendorProviderLazy = lazy(() => import('../components/RendorProvider'))
    const SyncProductsLazy = lazy(() => import('../components/Pages/SyncProducts'))
    const BoxSizesLazy = lazy(() => import('../components/BoxSizing/BoxSizing'))


    const FDOLazy = lazy(() => import('../components/Pages/FDO'))
    const SupportLazy = lazy(() => import('../components/Pages/Support'))
    const UserGuideLazy = lazy(() => import('./Pages/UserGuide'))

    return (
        <>
            <Suspense fallback={<div>Loading...</div>}>
                <Switch>
                    <Route exact path='/'>
                        {activePlan ? <ProvidersLazy/> : <PlansLazy/>}
                    </Route>

                    <PrivateRoute path='/plans' component={PlansLazy}/>
                    <PrivateRoute path='/providers' component={ProvidersLazy}/>
                    <PrivateRoute path='/locations' component={LocationsLazy}/>
                    <PrivateRoute path='/box_sizes' component={BoxSizesLazy}/>
                    <PrivateRoute path='/pallets' component={PalletsLazy}/>
                    <PrivateRoute path='/rad' component={RADLazy}/>
                    <PrivateRoute path='/carriers' component={CarriersLazy}/>
                    <PrivateRoute path='/sync_products' component={SyncProductsLazy}/>
                    <PrivateRoute path='/fdo' component={FDOLazy}/>
                    <PrivateRoute path='/support' component={SupportLazy}/>
                    <PrivateRoute path='/import_csv' component={ImportCsvLazy}/>
                    <PrivateRoute path='/user_guide' component={UserGuideLazy}/>
                    <PrivateRoute
                        path='/quote_settings/:slug/:id'
                        component={RendorProviderLazy}
                    />
                </Switch>
            </Suspense>
        </>
    );
};

export default AppRoutes;
