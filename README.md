**TaskFlow  - Task Management Application**

---

### ၁။ နည်းပညာအခြေခံ (Core Tech Stack)
ဒီ Project ဟာ **Angular 21** ကို အခြေခံထားပါတယ်။

### ၂။ ပရိုဂျက် တည်ဆောက်ပုံ (Project Structure)
*   **Environment:** API လိပ်စာတွေကို `environment.development.ts` မှာ သိမ်းထားပါတယ်။

### ၃။ အဓိက လုပ်ဆောင်ချက်များ (Key Core Logic)
ဒီ Application ရဲ့ "ဦးနှောက်" လို့ ပြောလို့ရတာက **`TaskService`** ပါ။ သူက အောက်ပါအချက်တွေကို တာဝန်ယူပါတယ်-
*   **State Management:** Signals ကို သုံးပြီး Task list တွေ၊ Search ရလဒ်တွေနဲ့ UI အဖွင့်အပိတ် (Drawer/Search) တွေကို ထိန်းချုပ်ပါတယ်။
*   **CRUD Operations:** Task တွေကို အသစ်ထည့်တာ၊ ဖတ်တာ၊ ပြင်တာနဲ့ ဖျက်တာတွေကို API နဲ့ ချိတ်ဆက်လုပ်ဆောင်ပါတယ်။
*   **Undo-Delete:** Task တစ်ခုကို ဖျက်လိုက်ရင် ချက်ချင်းမပျက်သွားသေးဘဲ ပြန်ယူချင်ရင် ယူလို့ရအောင် (Undo) လုပ်လို့ရအောင် စီစဉ်ထားပါတယ်။
*   **Offline Fallback:** တကယ်လို့ API က အလုပ်မလုပ်ရင်တောင် App က ရပ်မသွားဘဲ Mock Data (နမူနာဒေတာ) တွေနဲ့ ဆက်ပြီး အလုပ်လုပ်နိုင်အောင် လုပ်ထားပါတယ်။

### ၄။ UI Components များ
*   **Task Management:** Task တွေကို စာရင်းလိုက်ပြဖို့ (`TaskList`), တစ်ခုချင်းစီပြဖို့ (`TaskItem`) နဲ့ အသစ်ထည့်/ပြင်ဖို့ (`TaskForm`) ဆိုပြီး ခွဲထားပါတယ်။
*   **Search System:** `SearchOverlayComponent` ကနေတစ်ဆင့် Keyboard shortcut တွေနဲ့ မြန်မြန်ဆန်ဆန် ရှာဖွေနိုင်အောင် လုပ်ထားပါတယ်။
*   **Feedback System:** အသုံးပြုသူကို Message ပြဖို့ `ToastService` နဲ့ `ToastContainer` ကို သုံးထားပြီး၊ တစ်ခုခုဖျက်တော့မယ်ဆိုရင် သေချာလားလို့ မေးဖို့ `ConfirmModalComponent` ကို သုံးပါတယ်။
*   **Directives:** `PriorityBadgeDirective` ကို သုံးပြီး Task ရဲ့ အရေးကြီးပုံ (Priority) အလိုက် အရောင်တွေ၊ ပုံစံတွေ ခွဲပြပေးပါတယ်။

### ၅။ စမ်းသပ်စစ်ဆေးခြင်း (Testing)
Unit testing အတွက် **Vitest** ကို အသုံးပြုထားပါတယ်။ Test file တွေကို Component တွေနဲ့အတူတူ ကပ်လျက် (`.spec.ts`) ထားရှိတဲ့အတွက် ရှာရလွယ်ကူပါတယ်။ `ng test` နဲ့ စစ်ဆေးနိုင်ပါတယ်။

---