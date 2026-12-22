import java.security.*;import java.io.*;import java.util.*;import java.nio.file.*;
class Manifest{public static void main(String[] args)throws Exception{
 KeyStore ks=KeyStore.getInstance("PKCS12");char[] pw=System.getenv("KPASS").toCharArray();ks.load(new FileInputStream("test.p12"),pw);
 String msg=args[1]+"\n"+args[2]+"\n"+Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(Paths.get(args[0]))));
 Signature signer=Signature.getInstance("SHA256withRSA");signer.initSign((PrivateKey)ks.getKey("radio",pw));signer.update(msg.getBytes("UTF-8"));byte[] signature=signer.sign();
 signer.initVerify(ks.getCertificate("radio"));signer.update(msg.getBytes("UTF-8"));if(!signer.verify(signature))throw new Exception();
 System.out.println(msg+"\n"+Base64.getEncoder().encodeToString(signature));
}}
