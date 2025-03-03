-- Insert payment methods for Bram's accounts
INSERT INTO public.payment_methods (
    user_id, account_id, name, type, provider, last_four_digits, is_default, icon
)
SELECT 
    a.user_id,
    a.id as account_id,
    case 
        when a.type = 'credit_card' then 'Credit Card'
        when a.type = 'checking' then 'Debit Card'
        else initcap(a.type)
    end as name,
    case 
        when a.type = 'credit_card' then 'credit_card'
        when a.type = 'checking' then 'debit_card'
        when a.type = 'cash' then 'cash'
        else 'other'
    end as type,
    case 
        when a.type = 'credit_card' then 'visa'
        when a.type = 'checking' then 'bank'
        when a.type = 'cash' then 'cash'
        else 'other'
    end as provider,
    case 
        when a.type in ('credit_card', 'checking') then '0000'
        else null
    end as last_four_digits,
    case 
        when a.type = 'checking' then true
        else false
    end as is_default,
    a.icon
from public.accounts a
where a.user_id = '1842b4c2-6de9-44c3-8d2e-51f8a222252b';