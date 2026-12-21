import {
    createContext,
    useState,
    useEffect
} from "react";

import { useAuth } from "../hooks/useAuth";
import { getMyMemberships } from "../services/membershipService";

export const CompanyContext = createContext(null);

export function CompanyProvider({ children }) {

    const { user } = useAuth();

    const [memberships, setMemberships] = useState([]);
    const [activeMembership, setActiveMembership] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let cancelled = false;

        setMemberships([]);
        setActiveMembership(null);
        setError("");

        if (!user || user.is_superuser) {
            setLoading(false);
            return;
        }

        const fetchMemberships = async () => {
            try {
                setLoading(true);

                const data = await getMyMemberships();

                if (!cancelled) {

                    setMemberships(data);

                    const savedCompanyId = sessionStorage.getItem(
                        `active_company_${user.id}`
                    );

                    const selectedMembership =
                        data.find(
                            (membership) => membership.company === savedCompanyId
                        ) || data[0] || null;

                    setActiveMembership(selectedMembership);

                    if (selectedMembership) {
                        sessionStorage.setItem(
                            `active_company_${user.id}`,
                            selectedMembership.company
                        );
                    } else {
                        sessionStorage.removeItem(
                            `active_company_${user.id}`
                        );
                    }
                }

            } catch (error) {
                if (!cancelled) {
                    setError("Failed to load company memberships.");
                }

            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchMemberships();

        return () => {
            cancelled = true;
        };

    }, [user]);

    const switchCompany = (companyId) => {

        if (!user || user.is_superuser || loading) return false;

        const membership = memberships.find(
            (item) => item.company === companyId
        );

        if (!membership) return false;

        setActiveMembership(membership);

        sessionStorage.setItem(
            `active_company_${user.id}`,
            companyId
        );

        return true;
    };

    return (
        <CompanyContext.Provider
            value={{
                memberships,
                activeMembership,
                loading,
                error,
                switchCompany
            }}
        >
            {children}
        </CompanyContext.Provider>
    );
}