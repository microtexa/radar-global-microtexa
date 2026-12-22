package br.microtexa.radarmundial;
import android.app.Activity;
import android.os.Bundle;
import android.net.Uri;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.Manifest;
import android.webkit.*;
import android.view.*;
import android.graphics.Color;
import java.util.Collections;
import java.io.*;
public class MainActivity extends Activity {
 static final String ORIGIN="https://appassets.androidplatform.net", HOME=ORIGIN+"/radar.html";
 android.speech.tts.TextToSpeech speaker; boolean ready;WebView browser; PermissionRequest mic; GeolocationPermissions.Callback geo;String origin;
 View full;WebChromeClient.CustomViewCallback callback;
 boolean local(String url){return (ORIGIN+"/").equals(url)||ORIGIN.equals(url);}
 boolean granted(String p){return checkSelfPermission(p)==PackageManager.PERMISSION_GRANTED;}

 static final int CONTENT=10,ENGINE=5;
 static final String BASE="https://raw.githubusercontent.com/microtexa/radar-global-microtexa/main/microtexa-radio/";
 volatile String status="Versão integrada 1.8.0";
 static final java.util.concurrent.atomic.AtomicBoolean running=new java.util.concurrent.atomic.AtomicBoolean();
 int used;
 File edition(int n){return new File(getFilesDir(),"radar-"+n+".html");}
 int saved(){int n=getPreferences(0).getInt("edition",0);return n>CONTENT&&edition(n).isFile()?n:CONTENT;}
 InputStream current()throws IOException{
 if(used>CONTENT&&edition(used).isFile())return new FileInputStream(edition(used));
 return getAssets().open("radar.html");
 }
 static byte[] readLimited(InputStream in,int limit)throws IOException{
 try(InputStream input=in;ByteArrayOutputStream out=new ByteArrayOutputStream()){
 byte[] buf=new byte[32768];int n;while((n=input.read(buf))!=-1){if(out.size()+n>limit)throw new IOException();out.write(buf,0,n);}return out.toByteArray();}
 }
 static byte[] download(String path,int limit)throws IOException{
 java.net.HttpURLConnection c=(java.net.HttpURLConnection)new java.net.URL(BASE+path).openConnection();
 try{c.setConnectTimeout(8000);c.setReadTimeout(23000);c.setUseCaches(false);c.setInstanceFollowRedirects(false);
 if(c.getResponseCode()!=200)throw new IOException();return readLimited(c.getInputStream(),limit);}finally{c.disconnect();}
 }
 static final String MIME="application/vnd.android.package-archive";
 static final Uri INSTALL=Uri.parse("content://br.microtexa.radarmundial.update/radar.apk");
 static File updateFile(android.content.Context ctx){return new File(ctx.getCacheDir(),"radar-verified.apk");}
 public static class UpdateProvider extends android.content.ContentProvider{
 public boolean onCreate(){return true;}
 public String getType(Uri u){return INSTALL.equals(u)?MIME:null;}
 public android.os.ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{
 if(!INSTALL.equals(u)||!"r".equals(mode))throw new FileNotFoundException();
 return android.os.ParcelFileDescriptor.open(updateFile(getContext()),android.os.ParcelFileDescriptor.MODE_READ_ONLY);}
 public android.database.Cursor query(Uri u,String[] p,String s,String[] args,String sort){
 if(!INSTALL.equals(u))return null;
 android.database.MatrixCursor c=new android.database.MatrixCursor(new String[]{"_display_name","_size"});
 c.addRow(new Object[]{"Microtexa-Radar.apk",updateFile(getContext()).length()});return c;}
 public Uri insert(Uri u,android.content.ContentValues v){throw new UnsupportedOperationException();}
 public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
 public int update(Uri u,android.content.ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
 }
 boolean awaitingSource;
 void showUpdate(String msg){
 status=msg;
 if(!isDestroyed())browser.evaluateJavascript("if(document.getElementById('updates'))document.getElementById('updates').textContent="+org.json.JSONObject.quote(msg),null);}
 void installUpdate(){
 if(isFinishing()||isDestroyed())return;
 try{
 if(!updateFile(this).isFile())throw new IOException();
 if(!getPackageManager().canRequestPackageInstalls()){
 new android.app.AlertDialog.Builder(this).setTitle("Atualizar o Microtexa Radar").setMessage("O Android pede autorização para instalar o APK do GitHub. Permita esta fonte apenas se confiar nela. Volte aqui para confirmar a atualização.").setNegativeButton("Cancelar",null).setPositiveButton("Configurações",(d,i)->{
 try{awaitingSource=true;startActivityForResult(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+getPackageName())),71);}
 catch(Exception ex){awaitingSource=false;showUpdate("Abra o instalador Android pelo link abaixo.");}
 }).show();return;}
 showUpdate("Confirme a atualização no instalador do Android.");
 Intent intent=new Intent(Intent.ACTION_VIEW).setDataAndType(INSTALL,MIME).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
 startActivity(intent);
 }catch(Exception e){showUpdate("Não consegui abrir o instalador. Use o link do APK abaixo.");}
 }
 protected void onActivityResult(int code,int result,Intent data){
 super.onActivityResult(code,result,data);
 if(code==71&&awaitingSource){awaitingSource=false;if(getPackageManager().canRequestPackageInstalls())installUpdate();else showUpdate("Instalação não autorizada. A versão atual foi mantida.");}
 }
 void stage(byte[] bytes,int n,byte[] cert)throws Exception{
 File part=new File(getCacheDir(),"pending.apk");
 try{
 try(FileOutputStream out=new FileOutputStream(part)){out.write(bytes);out.getFD().sync();}
 android.content.pm.PackageInfo info=getPackageManager().getPackageArchiveInfo(part.getPath(),PackageManager.GET_SIGNATURES);
 if(info==null||!getPackageName().equals(info.packageName)||info.versionCode!=n||n<=CONTENT||info.signatures==null||info.signatures.length!=1||!java.util.Arrays.equals(cert,info.signatures[0].toByteArray()))throw new IOException();
 if(!part.renameTo(updateFile(this)))throw new IOException();
 status="Versão "+info.versionName+" verificada. Aguardando confirmação.";
 runOnUiThread(()->{if(!isDestroyed()&&!isFinishing()&&hasWindowFocus())installUpdate();});
 }finally{part.delete();}
 }
 void check(){check(false);}
 void check(boolean manual){
 if(!running.compareAndSet(false,true)){
 if(manual)android.widget.Toast.makeText(this,"Consulta em andamento. Aguarde e toque novamente.",android.widget.Toast.LENGTH_SHORT).show();
 return;}
 status="Consultando o GitHub…";
 new Thread(()->{try{
 String[] lines=new String(download("versao.txt",2500),"UTF-8").trim().split("\\n");
 if(lines.length!=4)throw new IOException();
 int n=Integer.parseInt(lines[0]),minimum=Integer.parseInt(lines[1]);
 java.security.Signature sig=java.security.Signature.getInstance("SHA256withRSA");
 byte[] crt=getPackageManager().getPackageInfo(getPackageName(),PackageManager.GET_SIGNATURES).signatures[0].toByteArray();
 sig.initVerify(java.security.cert.CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(crt)));
 sig.update((lines[0]+"\n"+lines[1]+"\n"+lines[2]).getBytes("UTF-8"));
 if(!sig.verify(android.util.Base64.decode(lines[3],2)))throw new IOException();
 if(manual&&n<=CONTENT){status="Seu aplicativo já está atualizado • 1.8.0";return;}
 if(manual&&n<saved())throw new IOException();
 if(!manual&&minimum>ENGINE){status="Há uma atualização do aplicativo. Toque em Atualizar aplicativo para instalar.";return;}
 if(!manual&&n<=saved()){status=saved()>used?"Atualizado. Feche e abra o aplicativo.":"Tudo atualizado • edição "+used;return;}
 status="Baixando e verificando a edição "+n+"…";
 byte[] bytes=download("Microtexa-Radar.apk",24000000);
 if(!lines[2].equals(android.util.Base64.encodeToString(java.security.MessageDigest.getInstance("SHA-256").digest(bytes),2)))throw new IOException();
 if(manual){stage(bytes,n,crt);return;}
 try(java.util.zip.ZipInputStream zip=new java.util.zip.ZipInputStream(new ByteArrayInputStream(bytes))){
 java.util.zip.ZipEntry item;
 while((item=zip.getNextEntry())!=null){
 if(!item.getName().equals("assets/radar.html"))continue;
 byte[] page=readLimited(zip,24000000);
 if(page.length<10000)throw new IOException();
 File part=new File(getFilesDir(),"nova.tmp");
 try(FileOutputStream out=new FileOutputStream(part)){out.write(page);out.getFD().sync();}
 if(!part.renameTo(edition(n)))throw new IOException();
 getPreferences(0).edit().putInt("edition",n).commit();
 status="Nova edição pronta. Feche e abra o aplicativo.";return;
 }}throw new IOException();
 }catch(Exception ex){status="Sem atualização confirmada. Edição "+used+" em uso.";}
 finally{running.set(false);runOnUiThread(()->{if(!isDestroyed())browser.evaluateJavascript("if(document.getElementById('updates'))document.getElementById('updates').textContent="+org.json.JSONObject.quote(status),null);});}
 }).start();
 }
 android.app.Dialog articleDialog;
 android.webkit.WebView articleView;
 static final String CB="https://cbradio.pages.dev/";
 static final String READ_CHANNELS="(function(open,channel){\n if(location.origin!=='https://cbradio.pages.dev')return null\n const list=document.getElementById('channelList'),drawer=document.getElementById('channelListModal'),dial=document.getElementById('channelIndicator')\n if(!list||!drawer||!dial)return null\n if(open&&!drawer.matches('.active,.opening,.closing'))dial.click()\n const rows=Array.from(list.querySelectorAll('li[data-channel-id]'))\n if(channel){\n  if(!drawer.matches('.active,.opening')){dial.click();return null}\n  if(document.querySelector('#nicknameModal')?.getClientRects().length &&getComputedStyle(document.querySelector('#nicknameModal')).visibility==='visible'&&getComputedStyle(document.querySelector('#nicknameModal')).opacity!=='0')return 'nick'\n  const row=rows.find(el=>Number(el.dataset.channelId.slice(3))===channel)\n  if(row)row.querySelector('.channel-list-label')?.click()\n  return null\n }\n if(!drawer.matches('.active,.opening'))return 'closed'\n const text=drawer.innerText, total=text.match(/(\\d+)\\s+online now/i)\n if(!navigator.onLine||!total||rows.length<1)return null\n const hits=[]\n for(const row of rows){\n  const n=Number(row.dataset.channelId.slice(3)), count=parseInt(row.querySelector('.channel-count')?.textContent,10)\n  if(n>0&&n<=40&&count>0)hits.push([n,count])\n }\n hits.sort((a,b)=>b[1]-a[1])\n return total[1]+hits.map(([n,k])=>'|'+n+':'+k).join('')\n})\n";
 android.app.Dialog cbDialog;
 WebView cbPage;
 void openCB(){
 if(cbDialog!=null||articleDialog!=null||isFinishing())return;
 android.app.Dialog dlg=cbDialog=new android.app.Dialog(this,android.R.style.Theme_Material_NoActionBar);
 android.widget.LinearLayout root=new android.widget.LinearLayout(this);root.setOrientation(1);root.setBackgroundColor(Color.rgb(8,21,33));
 if(android.os.Build.VERSION.SDK_INT>=30)root.setOnApplyWindowInsetsListener((v,i)->{
 android.graphics.Insets a=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());v.setPadding(a.left,a.top,a.right,a.bottom);return i;});
 android.widget.LinearLayout bar=new android.widget.LinearLayout(this),chips=new android.widget.LinearLayout(this);
 android.widget.HorizontalScrollView strip=new android.widget.HorizontalScrollView(this);strip.addView(chips);
 android.widget.Button back=new android.widget.Button(this),scan=new android.widget.Button(this);
 android.widget.TextView state=new android.widget.TextView(this);state.setTextColor(Color.rgb(114,244,204));state.setGravity(17);state.setText("C-Rádio • conectando…");
 back.setText("Voltar");scan.setText("SCAN");bar.addView(back);bar.addView(state,new android.widget.LinearLayout.LayoutParams(0,-2,1));bar.addView(scan);root.addView(bar);root.addView(strip);
 WebView page=cbPage=new WebView(this);root.addView(page,new android.widget.LinearLayout.LayoutParams(-1,0,1));
 WebSettings settings=page.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);settings.setAllowContentAccess(false);settings.setAllowFileAccess(false);settings.setGeolocationEnabled(false);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
 class Radar implements Runnable{
 String prior="";boolean open=true;
 public void run(){
 if(page!=cbPage)return;
 page.evaluateJavascript(READ_CHANNELS+"("+open+",0)",raw->{
 if(page!=cbPage)return;
 String value=raw==null?"":raw.replace("\"","");
 if("closed".equals(value)){state.setText("C-Rádio • toque SCAN");open=false;}
 else if(value.matches("[0-9]{1,7}(\\|[0-9]{1,2}:[0-9]{1,7}){0,40}")){
 open=false;
 String[] items=value.split("[|]");
 state.setText("C-Rádio • "+items[0]+" online");
 if(!prior.equals(value)){
 chips.removeAllViews();
 for(int k=1;k<items.length;k++){
 String[] fields=items[k].split(":");int id=Integer.parseInt(fields[0]);
 android.widget.Button b=new android.widget.Button(MainActivity.this);b.setText("Canal "+id+" · "+fields[1]+" online");b.setAllCaps(false);
 b.setOnClickListener(v->page.evaluateJavascript(READ_CHANNELS+"(false,"+id+")",answer->{
 if("\"nick\"".equals(answer))android.widget.Toast.makeText(MainActivity.this,"Escolha seu apelido no C-Rádio e toque no canal novamente.",android.widget.Toast.LENGTH_LONG).show();}));
 chips.addView(b);}
 }
 }else state.setText("C-Rádio • aguardando dados");
 if(!value.matches("[0-9].*"))chips.removeAllViews();
 prior=value;
 page.postDelayed(this,1800);
 });
 }
 }
 Radar radar=new Radar();
 back.setOnClickListener(v->dlg.dismiss());
 scan.setOnClickListener(v->{radar.open=true;state.setText("Abrindo canais…");});
 page.setWebViewClient(new WebViewClient(){
 public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
 if(!req.isForMainFrame()||CB.equals(req.getUrl().toString()))return false;
 if(req.hasGesture()&&"https".equals(req.getUrl().getScheme()))try{startActivity(new Intent(Intent.ACTION_VIEW,req.getUrl()));}catch(Exception ignored){}
 return true;}
 public void onPageFinished(WebView v,String url){if(CB.equals(url)&&page==cbPage){page.removeCallbacks(radar);radar.open=true;page.post(radar);}}
 });
 page.setWebChromeClient(new WebChromeClient(){
 public void onPermissionRequest(PermissionRequest r){
 if(page!=cbPage||!CB.equals(r.getOrigin().toString())||mic!=null||!java.util.Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)){r.deny();return;}
 new android.app.AlertDialog.Builder(MainActivity.this).setMessage("Permitir que o C-Rádio use o microfone para conversar nesta sessão?").setNegativeButton("Agora não",(d,i)->r.deny()).setPositiveButton("Permitir",(d,i)->{
 if(page!=cbPage||mic!=null){r.deny();return;}
 if(granted(Manifest.permission.RECORD_AUDIO))r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
 else{mic=r;requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},10);}
 }).setOnCancelListener(d->r.deny()).show();
 }
 public void onPermissionRequestCanceled(PermissionRequest r){if(mic==r)mic=null;}
 });
 dlg.setContentView(root);dlg.setOnDismissListener(d->{cbPage=null;cbDialog=null;page.removeCallbacks(radar);page.stopLoading();root.removeView(page);page.destroy();});
 dlg.show();page.loadUrl(CB);
 }
 void openArticle(String address){
 if(articleDialog!=null||!"https".equals(Uri.parse(address).getScheme()))return;
 if(speaker!=null)speaker.stop();
 android.app.Dialog dlg=articleDialog=new android.app.Dialog(this,android.R.style.Theme_Material_NoActionBar);
 android.widget.LinearLayout root=new android.widget.LinearLayout(this);root.setOrientation(1);
 android.widget.LinearLayout bar=new android.widget.LinearLayout(this);
 android.widget.Button close=new android.widget.Button(this),listen=new android.widget.Button(this),stop=new android.widget.Button(this);
 close.setText("Voltar");listen.setText("Ouvir matéria");stop.setText("Parar");
 bar.addView(close);bar.addView(listen,new android.widget.LinearLayout.LayoutParams(0,-2,1));bar.addView(stop);
 android.widget.TextView note=new android.widget.TextView(this);note.setPadding(18,12,18,12);note.setText("Abrindo a fonte…");
 WebView page=articleView=new WebView(this);WebSettings cfg=page.getSettings();cfg.setJavaScriptEnabled(true);cfg.setDomStorageEnabled(true);cfg.setAllowContentAccess(false);cfg.setAllowFileAccess(false);cfg.setGeolocationEnabled(false);cfg.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
 page.setWebChromeClient(new WebChromeClient(){public void onPermissionRequest(PermissionRequest r){r.deny();}});
 page.setWebViewClient(new WebViewClient(){
 public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){return !"https".equals(req.getUrl().getScheme());}
 public void onPageStarted(WebView w,String url,android.graphics.Bitmap icon){if(speaker!=null)speaker.stop();note.setText("Abrindo "+Uri.parse(url).getHost());}
 public void onPageFinished(WebView w,String url){note.setText(Uri.parse(url).getHost()+" • Toque em Ouvir matéria para ler o texto disponível.");}
 });
 close.setOnClickListener(v->dlg.dismiss());
 stop.setOnClickListener(v->{if(speaker!=null)speaker.stop();note.setText("Leitura interrompida.");});
 listen.setOnClickListener(v->{
 if(!ready){note.setText("Instale ou ative uma voz em português nas configurações do Android.");return;}
 page.evaluateJavascript("(()=>{const ok=p=>p.getClientRects().length&&getComputedStyle(p).visibility==='visible'&&getComputedStyle(p).opacity!=='0'&&!p.closest('nav,footer,aside,form,[hidden],[aria-hidden=true],.advertisement,.related,.share,.comments')\nconst roots=[...document.querySelectorAll('[itemprop=articleBody],.entry-content,.article-body,.content-text,article,main,[role=main]')]\nconst best=roots.map(el=>Array.from(new Set([...el.querySelectorAll('p,h2,li')].filter(p=>ok(p)&&!p.querySelector('p')&&(!p.closest('li')||!p.querySelector('a'))).map(p=>p.innerText.trim()).filter(t=>t.length>8))).join('\\n\\n')).filter(t=>t.length>=90)\nreturn best.length?[(document.querySelector('h1')?.innerText||''),best[0]].join('\\n'):''})()\n",raw->{
 if(articleView!=page)return;
 try{
 Object result=new org.json.JSONTokener(raw).nextValue();
 if(!(result instanceof String)||((String)result).length()<90){note.setText("Texto não disponível. Abra a matéria na fonte e aguarde o carregamento.");return;}
 String text=(String)result;
 if(text.length()>99000){note.setText("Texto longo demais para uma única leitura.");return;}
 speaker.stop();int start=0;
 while(start<text.length()){
 int last=Math.min(start+3000,text.length());
 if(last<text.length()){int i=text.lastIndexOf(' ',last);if(i>start)last=i;}
 if(speaker.speak(text.substring(start,last),android.speech.tts.TextToSpeech.QUEUE_ADD,null,last==text.length()?"article":"article-part")<0){speaker.stop();note.setText("Não foi possível iniciar a leitura.");return;}
 start=last;}
 note.setText("Lendo o texto disponível na página.");
 }catch(Exception ex){note.setText("Não foi possível identificar o texto da notícia.");}
 });});
 root.addView(bar);root.addView(note);root.addView(page,new android.widget.LinearLayout.LayoutParams(-1,0,1));
 dlg.setContentView(root);dlg.setOnDismissListener(d->{articleDialog=null;articleView=null;if(speaker!=null)speaker.stop();page.stopLoading();root.removeView(page);page.destroy();});
 dlg.show();page.loadUrl(address);
 }
 public void onCreate(Bundle saved){
 super.onCreate(saved);
 browser=new WebView(this);browser.setBackgroundColor(Color.rgb(5,12,22));
 setContentView(browser);
 if(android.os.Build.VERSION.SDK_INT>=30){
 browser.setOnApplyWindowInsetsListener((v,insets)->{
 android.graphics.Insets b=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());v.setPadding(b.left,b.top,b.right,b.bottom);return insets;});}
 WebSettings s=browser.getSettings();
 if((getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_TYPE_MASK)==android.content.res.Configuration.UI_MODE_TYPE_TELEVISION||getPackageManager().hasSystemFeature("android.software.leanback"))s.setUserAgentString(s.getUserAgentString()+" SmartTV");
 s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setGeolocationEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMediaPlaybackRequiresUserGesture(false);s.setSupportZoom(false);
 browser.setWebViewClient(new WebViewClient(){
 public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){
 String route=req.getUrl().toString();
 if(route.startsWith(ORIGIN+"/country?q=")&&"GET".equals(req.getMethod())){
 String q=req.getUrl().getQueryParameter("q");
 if(q==null||q.length()>200)return null;
 try{
 java.net.HttpURLConnection connection=(java.net.HttpURLConnection)new java.net.URL("https://news.google.com/rss/search?q="+Uri.encode(q)+"&hl=pt-BR&gl=BR&ceid=BR:pt-419").openConnection();
 connection.setConnectTimeout(5000);connection.setReadTimeout(7000);connection.setInstanceFollowRedirects(false);
 try{if(connection.getResponseCode()!=200)return null;
 return new WebResourceResponse("application/xml","utf-8",new ByteArrayInputStream(readLimited(connection.getInputStream(),2000000)));}finally{connection.disconnect();}
 }catch(IOException error){return null;}}

 if("GET".equals(req.getMethod())&&(route.equals(ORIGIN+"/camara")||route.equals(ORIGIN+"/ebc")||route.equals(ORIGIN+"/peace")||route.matches(java.util.regex.Pattern.quote(ORIGIN)+"/lat/-?[0-9]{1,2}[.][0-9]{2}/lon/-?[0-9]{1,3}[.][0-9]{2}/dist/150"))){
 boolean peace=route.endsWith("/peace");
 try{
 java.net.HttpURLConnection con=(java.net.HttpURLConnection)new java.net.URL(route.endsWith("/camara")?"https://www.camara.leg.br/noticias/rss/ultimas-noticias/":route.endsWith("/ebc")?"https://agenciabrasil.ebc.com.br/feed/ultimasnoticias/feed.xml":peace?"https://news.un.org/feed/subscribe/pt/news/topic/peace-and-security/feed/rss.xml":"https://api.adsb.lol/v2"+route.substring(ORIGIN.length())).openConnection();
 con.setConnectTimeout(5500);con.setReadTimeout(7000);con.setInstanceFollowRedirects(false);
 if(con.getResponseCode()!=200){con.disconnect();return null;}
 return new WebResourceResponse(peace?"application/xml":"application/json","utf-8",200,"OK",Collections.singletonMap("Cache-Control","no-store"),con.getInputStream());
 }catch(IOException error){return null;}}
 if(!HOME.equals(route))return null;
 try{return new WebResourceResponse("text/html","utf-8",200,"OK",Collections.singletonMap("Cache-Control","no-cache"),current());}catch(IOException e){return null;}}
 public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest request){
 if(!request.isForMainFrame()||HOME.equals(request.getUrl().toString()))return false;
 if(request.hasGesture()&&"https".equals(request.getUrl().getScheme()))try{startActivity(new Intent(Intent.ACTION_VIEW,request.getUrl()));}catch(Exception ignored){}
 return true;}
 });
 speaker=new android.speech.tts.TextToSpeech(this,status->{
 if(status!=0||speaker==null)return;
 ready=speaker.setLanguage(new java.util.Locale("pt","BR"))>=0;
 speaker.setSpeechRate(.95f);speaker.setPitch(.91f);
 speaker.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener(){
 public void onStart(String id){}
 public void onError(String id){onDone(id);}
 public void onDone(String id){if(id!=null&&id.matches("[0-9]+"))runOnUiThread(()->{if(!isDestroyed())browser.evaluateJavascript("window.mxVoiceDone?.("+id+")",null);});}
 });});
 browser.setWebChromeClient(new WebChromeClient(){
 public boolean onJsPrompt(WebView v,String url,String msg,String value,JsPromptResult res){
 if(HOME.equals(url)&&"MX_CB_SCAN".equals(msg)){res.confirm("ok");browser.post(MainActivity.this::openCB);return true;}
 if(HOME.equals(url)&&"MX_ARTICLE".equals(msg)&&value!=null&&value.length()<8000&&value.startsWith("https://")){res.confirm("ok");browser.post(()->openArticle(value));return true;}
 if(HOME.equals(url)&&("MX_CHECK".equals(msg)||"MX_STATUS".equals(msg))){if("MX_CHECK".equals(msg))check(true);res.confirm(status);return true;}
 if(!HOME.equals(url)||!ready||value==null||msg==null){res.cancel();return true;}
 if(msg.equals("MX_STOP")){speaker.stop();res.confirm("ok");return true;}
 if(msg.matches("MX_SPEAK_[0-9]+")&&value.length()>0&&value.length()<100000){
 String id=msg.substring(9);int start=0;speaker.stop();
 while(start<value.length()){
 int end=Math.min(value.length(),start+3200);
 if(end<value.length()){int k=value.lastIndexOf(' ',end);if(k>start)end=k;}
 if(speaker.speak(value.substring(start,end),android.speech.tts.TextToSpeech.QUEUE_ADD,null,end==value.length()?id:"part")<0){speaker.stop();res.cancel();return true;}
 start=end;}
 res.confirm("ok");return true;}
 res.cancel();return true;}

 public void onPermissionRequest(PermissionRequest req){
 if(!local(req.getOrigin().toString())||mic!=null||!java.util.Arrays.asList(req.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)){req.deny();return;}
 if(granted(Manifest.permission.RECORD_AUDIO))req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
 else{mic=req;requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},10);}}
 public void onPermissionRequestCanceled(PermissionRequest req){if(mic==req)mic=null;}
 public void onGeolocationPermissionsShowPrompt(String src,GeolocationPermissions.Callback cb){
 if(!local(src)||geo!=null){cb.invoke(src,false,false);return;}
 if(granted(Manifest.permission.ACCESS_COARSE_LOCATION)){cb.invoke(src,true,false);return;}
 geo=cb;origin=src;requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION,Manifest.permission.ACCESS_FINE_LOCATION},20);}
 public void onShowCustomView(View v,CustomViewCallback cb){if(full!=null){cb.onCustomViewHidden();return;}full=v;callback=cb;addContentView(v,new ViewGroup.LayoutParams(-1,-1));browser.setVisibility(View.GONE);}
 public void onHideCustomView(){exitFull();}
 });
 used=saved();browser.loadUrl(HOME);check();browser.requestFocus();
 }
 public void onRequestPermissionsResult(int code,String[] p,int[] result){
 super.onRequestPermissionsResult(code,p,result);
 if(code==10&&mic!=null){PermissionRequest r=mic;mic=null;if(granted(Manifest.permission.RECORD_AUDIO))r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});else r.deny();}
 if(code==20&&geo!=null){geo.invoke(origin,granted(Manifest.permission.ACCESS_COARSE_LOCATION),false);geo=null;}
 }
 void exitFull(){if(full==null)return;((ViewGroup)full.getParent()).removeView(full);full=null;browser.setVisibility(View.VISIBLE);callback.onCustomViewHidden();}
 public void onBackPressed(){if(full!=null){exitFull();return;}browser.evaluateJavascript("window.mxTVBack?window.mxTVBack():document.getElementById('mxmodal')?(document.getElementById('undoLayers').click(),true):document.body.classList.contains('opened')?(document.getElementById('close').click(),true):false",v->{if(!"true".equals(v))finish();});}
 protected void onPause(){if(cbPage!=null)cbPage.onPause();browser.evaluateJavascript("document.querySelectorAll('iframe').forEach(f=>{try{f.contentWindow.dispatchEvent(new Event('blur'))}catch(e){}});document.querySelectorAll('video,audio').forEach(v=>v.pause())",null);browser.onPause();super.onPause();}
 protected void onResume(){super.onResume();if(cbPage!=null)cbPage.onResume();browser.onResume();}
 protected void onDestroy(){if(cbDialog!=null)cbDialog.dismiss();if(articleDialog!=null)articleDialog.dismiss();if(speaker!=null){speaker.stop();speaker.shutdown();}browser.destroy();super.onDestroy();}
}
