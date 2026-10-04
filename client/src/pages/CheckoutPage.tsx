import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import ForbesShell from "@/components/ForbesShell";
import { trpc } from "@/lib/trpc";
import { Check, Shield, CreditCard, Building2, Smartphone, Wallet, Lock, Loader2, ArrowUpRight } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function CheckoutPage() {
  const [, setLocation] = useLocation();
  const [session, setSession] = useState<any>(null);
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "annual">("monthly");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking" | "wallet">("upi");
  const [checkoutState, setCheckoutState] = useState<"idle" | "processing" | "success" | "failed">("idle");
  const [simulationData, setSimulationData] = useState<any>(null);

  const checkoutMutation = trpc.subscription.simulateCheckout.useMutation();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
  }, []);

  const prices = {
    monthly: 499,
    annual: 4999,
  };

  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      setLocation("/login");
      return;
    }

    setCheckoutState("processing");

    // Simulate network delay
    setTimeout(async () => {
      try {
        const result = await checkoutMutation.mutateAsync({
          plan: selectedPlan,
          amount: prices[selectedPlan],
          paymentMethod,
        });

        if (result.status === "simulated_success") {
          setSimulationData(result);
          setCheckoutState("success");
        } else {
          setCheckoutState("failed");
        }
      } catch (err) {
        console.error("Simulation failed", err);
        setCheckoutState("failed");
      }
    }, 2500);
  };

  if (checkoutState === "success") {
    return (
      <ForbesShell>
        <div className="utility-page container-narrow">
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ width: 64, height: 64, background: "#000", color: "#fff", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
              <Check size={32} />
            </div>
            <h1 style={{ marginBottom: 12 }}>Payment Successful</h1>
            <p style={{ color: "var(--muted)", marginBottom: 32 }}>
              ✓ Payment simulation completed locally.
            </p>
            <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: 8, maxWidth: 400, margin: "0 auto", textAlign: "left", border: "1px solid var(--line)", fontFamily: "var(--mono)", fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "var(--muted)" }}>Order ID</span>
                <strong>{simulationData?.orderId}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "var(--muted)" }}>Subscription</span>
                <strong>Forbes50 Premium ({selectedPlan})</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "var(--muted)" }}>Amount</span>
                <strong>₹{prices[selectedPlan].toLocaleString()}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "var(--muted)" }}>Payment Mode</span>
                <strong>SIMULATION</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--muted)" }}>Status</span>
                <strong style={{ color: "#16a34a" }}>SIMULATED SUCCESS</strong>
              </div>
            </div>
            <div style={{ marginTop: 40 }}>
              <Link href="/account" className="button button--dark">
                Go to Account <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </ForbesShell>
    );
  }

  if (checkoutState === "processing") {
    return (
      <ForbesShell>
        <div className="utility-page container-narrow">
          <div style={{ textAlign: "center", padding: "100px 0" }}>
            <Loader2 className="animate-spin" size={48} style={{ margin: "0 auto 24px" }} />
            <h2>Processing Payment Simulation</h2>
            <p style={{ color: "var(--muted)", marginTop: 12 }}>
              Please do not refresh or close this window.<br/>
              Simulating secure transaction locally...
            </p>
          </div>
        </div>
      </ForbesShell>
    );
  }

  return (
    <ForbesShell>
      <div className="utility-page container-narrow" style={{ padding: "40px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 40 }}>
          <Lock size={20} />
          <h1 style={{ fontSize: 24, margin: 0, fontFamily: "var(--sans)" }}>FORBES50 Secure Checkout</h1>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 40, alignItems: "start" }}>
          
          {/* Main Checkout Form */}
          <div style={{ background: "#fff", padding: 32, borderRadius: 12, border: "1px solid var(--line)", boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}>
            <h3 style={{ marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid var(--line)" }}>Select Payment Method</h3>
            
            <div style={{ display: "flex", gap: 12, marginBottom: 32 }}>
              <button 
                type="button"
                onClick={() => setPaymentMethod("upi")}
                style={{ flex: 1, padding: "16px 8px", background: paymentMethod === "upi" ? "#f8f9fa" : "#fff", border: `1px solid ${paymentMethod === "upi" ? "#000" : "var(--line)"}`, borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, cursor: "pointer" }}
              >
                <Smartphone size={24} color={paymentMethod === "upi" ? "#000" : "#666"} />
                <span style={{ fontSize: 13, fontWeight: paymentMethod === "upi" ? 600 : 400 }}>UPI</span>
              </button>
              <button 
                type="button"
                onClick={() => setPaymentMethod("card")}
                style={{ flex: 1, padding: "16px 8px", background: paymentMethod === "card" ? "#f8f9fa" : "#fff", border: `1px solid ${paymentMethod === "card" ? "#000" : "var(--line)"}`, borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, cursor: "pointer" }}
              >
                <CreditCard size={24} color={paymentMethod === "card" ? "#000" : "#666"} />
                <span style={{ fontSize: 13, fontWeight: paymentMethod === "card" ? 600 : 400 }}>Card</span>
              </button>
              <button 
                type="button"
                onClick={() => setPaymentMethod("netbanking")}
                style={{ flex: 1, padding: "16px 8px", background: paymentMethod === "netbanking" ? "#f8f9fa" : "#fff", border: `1px solid ${paymentMethod === "netbanking" ? "#000" : "var(--line)"}`, borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, cursor: "pointer" }}
              >
                <Building2 size={24} color={paymentMethod === "netbanking" ? "#000" : "#666"} />
                <span style={{ fontSize: 13, fontWeight: paymentMethod === "netbanking" ? 600 : 400 }}>Net Banking</span>
              </button>
              <button 
                type="button"
                onClick={() => setPaymentMethod("wallet")}
                style={{ flex: 1, padding: "16px 8px", background: paymentMethod === "wallet" ? "#f8f9fa" : "#fff", border: `1px solid ${paymentMethod === "wallet" ? "#000" : "var(--line)"}`, borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, cursor: "pointer" }}
              >
                <Wallet size={24} color={paymentMethod === "wallet" ? "#000" : "#666"} />
                <span style={{ fontSize: 13, fontWeight: paymentMethod === "wallet" ? 600 : 400 }}>Wallet</span>
              </button>
            </div>

            <form onSubmit={handleSimulatePayment}>
              {paymentMethod === "upi" && (
                <div style={{ marginBottom: 32 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>UPI ID / VPA</label>
                  <input type="text" placeholder="example@upi" required style={{ width: "100%", padding: "12px", border: "1px solid var(--line)", borderRadius: 6, fontSize: 15 }} />
                  <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 8 }}>A simulated payment request will be mocked locally.</p>
                </div>
              )}

              {paymentMethod === "card" && (
                <div style={{ marginBottom: 32 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Card Number</label>
                  <input type="text" placeholder="4111 1111 1111 1111" required maxLength={19} style={{ width: "100%", padding: "12px", border: "1px solid var(--line)", borderRadius: 6, fontSize: 15, marginBottom: 16 }} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Expiry</label>
                      <input type="text" placeholder="MM/YY" required maxLength={5} style={{ width: "100%", padding: "12px", border: "1px solid var(--line)", borderRadius: 6, fontSize: 15 }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>CVV</label>
                      <input type="password" placeholder="123" required maxLength={4} style={{ width: "100%", padding: "12px", border: "1px solid var(--line)", borderRadius: 6, fontSize: 15 }} />
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 12 }}>Use any mock details. Real card credentials are not transmitted or saved.</p>
                </div>
              )}

              {paymentMethod === "netbanking" && (
                <div style={{ marginBottom: 32 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Select Bank</label>
                  <select required style={{ width: "100%", padding: "12px", border: "1px solid var(--line)", borderRadius: 6, fontSize: 15, background: "#fff" }}>
                    <option value="">Select your bank</option>
                    <option value="hdfc">HDFC Bank</option>
                    <option value="icici">ICICI Bank</option>
                    <option value="sbi">State Bank of India</option>
                    <option value="axis">Axis Bank</option>
                    <option value="kotak">Kotak Mahindra Bank</option>
                    <option value="other">Other Banks</option>
                  </select>
                </div>
              )}

              {paymentMethod === "wallet" && (
                <div style={{ marginBottom: 32 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Select Wallet</label>
                  <select required style={{ width: "100%", padding: "12px", border: "1px solid var(--line)", borderRadius: 6, fontSize: 15, background: "#fff" }}>
                    <option value="">Select a wallet</option>
                    <option value="paytm">Paytm</option>
                    <option value="phonepe">PhonePe</option>
                    <option value="amazon">Amazon Pay</option>
                    <option value="mobikwik">MobiKwik</option>
                  </select>
                </div>
              )}

              <button type="submit" className="button button--dark" style={{ width: "100%", padding: "16px", fontSize: 16 }}>
                Simulate Payment of ₹{prices[selectedPlan].toLocaleString()}
              </button>
            </form>
            <div style={{ textAlign: "center", marginTop: 24, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "var(--muted)", fontSize: 12 }}>
              <Shield size={14} /> <span>100% Secure Simulated Environment</span>
            </div>
          </div>

          {/* Order Summary sidebar */}
          <div>
            <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: 12, border: "1px solid var(--line)", marginBottom: 24 }}>
              <h4 style={{ marginBottom: 20 }}>Order Summary</h4>
              
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
                <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, border: `1px solid ${selectedPlan === "monthly" ? "#000" : "var(--line)"}`, borderRadius: 6, cursor: "pointer", background: selectedPlan === "monthly" ? "#f8f9fa" : "#fff" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input type="radio" name="plan" checked={selectedPlan === "monthly"} onChange={() => setSelectedPlan("monthly")} style={{ margin: 0 }} />
                    <strong>Monthly</strong>
                  </div>
                  <span>₹499</span>
                </label>
                
                <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, border: `1px solid ${selectedPlan === "annual" ? "#000" : "var(--line)"}`, borderRadius: 6, cursor: "pointer", background: selectedPlan === "annual" ? "#f8f9fa" : "#fff" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input type="radio" name="plan" checked={selectedPlan === "annual"} onChange={() => setSelectedPlan("annual")} style={{ margin: 0 }} />
                    <strong>Annual</strong>
                  </div>
                  <span>₹4,999</span>
                </label>
              </div>

              <div style={{ padding: "16px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ color: "var(--muted)" }}>Subtotal</span>
                  <span>₹{prices[selectedPlan].toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--muted)" }}>Taxes (Simulated)</span>
                  <span>₹0</span>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 700 }}>
                <span>Total</span>
                <span>₹{prices[selectedPlan].toLocaleString()}</span>
              </div>
            </div>

            <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>
              <p style={{ marginBottom: 12 }}>
                <strong>Note:</strong> This is a local simulation for Forbes50 development. No external gateways are connected. No real payments are processed.
              </p>
              <p>
                By continuing, you agree to the simulated transaction recording in the local database.
              </p>
            </div>
          </div>

        </div>
      </div>
    </ForbesShell>
  );
}
